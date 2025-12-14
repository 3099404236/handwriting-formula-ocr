const http = require('http');
const https = require('https');
const fs = require('fs');
const path = require('path');

const PORT = 3000;

// Mathpix API 配置 (免费额度: 100次/月)
// 去 https://mathpix.com/ocr 注册获取 API Key
const MATHPIX_APP_ID = process.env.MATHPIX_APP_ID || 'YOUR_APP_ID';
const MATHPIX_APP_KEY = process.env.MATHPIX_APP_KEY || 'YOUR_APP_KEY';

const server = http.createServer((req, res) => {
    // CORS 头
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    if (req.method === 'OPTIONS') {
        res.writeHead(204);
        res.end();
        return;
    }

    // API 中转
    if (req.method === 'POST' && req.url === '/api/ocr') {
        let body = '';
        req.on('data', chunk => body += chunk);
        req.on('end', async () => {
            try {
                const { image } = JSON.parse(body);

                // 检查是否配置了 API Key
                if (MATHPIX_APP_ID === 'YOUR_APP_ID') {
                    res.writeHead(200, { 'Content-Type': 'application/json' });
                    res.end(JSON.stringify({
                        status: false,
                        message: '请先配置 Mathpix API Key，在 server.js 中填入或设置环境变量'
                    }));
                    return;
                }

                // 使用 Mathpix API
                const postData = JSON.stringify({
                    src: `data:image/png;base64,${image}`,
                    formats: ['latex_simplified'],
                    data_options: {
                        include_asciimath: false
                    }
                });

                const options = {
                    hostname: 'api.mathpix.com',
                    path: '/v3/text',
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'app_id': MATHPIX_APP_ID,
                        'app_key': MATHPIX_APP_KEY
                    }
                };

                const apiReq = https.request(options, (apiRes) => {
                    let data = '';
                    apiRes.on('data', chunk => data += chunk);
                    apiRes.on('end', () => {
                        try {
                            const result = JSON.parse(data);
                            if (result.latex_simplified) {
                                res.writeHead(200, { 'Content-Type': 'application/json' });
                                res.end(JSON.stringify({
                                    status: true,
                                    res: { latex: result.latex_simplified }
                                }));
                            } else if (result.error) {
                                res.writeHead(200, { 'Content-Type': 'application/json' });
                                res.end(JSON.stringify({
                                    status: false,
                                    message: result.error
                                }));
                            } else {
                                res.writeHead(200, { 'Content-Type': 'application/json' });
                                res.end(JSON.stringify({
                                    status: false,
                                    message: '未识别到公式'
                                }));
                            }
                        } catch (e) {
                            res.writeHead(500, { 'Content-Type': 'application/json' });
                            res.end(JSON.stringify({ error: '解析响应失败' }));
                        }
                    });
                });

                apiReq.on('error', (e) => {
                    res.writeHead(500, { 'Content-Type': 'application/json' });
                    res.end(JSON.stringify({ error: e.message }));
                });

                apiReq.write(postData);
                apiReq.end();
            } catch (e) {
                res.writeHead(400, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ error: '请求格式错误: ' + e.message }));
            }
        });
        return;
    }

    // 静态文件服务
    let filePath = req.url === '/' ? '/index.html' : req.url;
    filePath = path.join(__dirname, filePath);

    const extname = path.extname(filePath);
    const contentTypes = {
        '.html': 'text/html; charset=utf-8',
        '.js': 'text/javascript',
        '.css': 'text/css',
        '.png': 'image/png',
        '.jpg': 'image/jpeg',
        '.ico': 'image/x-icon'
    };

    fs.readFile(filePath, (err, content) => {
        if (err) {
            res.writeHead(404);
            res.end('Not Found');
        } else {
            res.writeHead(200, { 'Content-Type': contentTypes[extname] || 'text/plain' });
            res.end(content);
        }
    });
});

server.listen(PORT, () => {
    console.log(`服务器已启动: http://localhost:${PORT}`);
    console.log('在 iPad 上访问: http://你电脑的IP:3000');
    console.log('按 Ctrl+C 停止服务器');
});
