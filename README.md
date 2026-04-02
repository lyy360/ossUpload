# OSS 文件上传签名服务

基于 Node.js + Express 的阿里云 OSS 文件上传签名服务，支持 AES 加密传输。

## 功能特性

- ✅ 生成阿里云 OSS 上传签名
- ✅ AES-CBC 加密/解密
- ✅ 支持多渠道配置
- ✅ 安全的签名生成机制
- ✅ 完整的错误处理

## 目录结构

```
backServer/
├── server.js           # 服务入口
├── package.json        # 依赖配置
├── .env.example        # 环境变量示例
├── routes/
│   └── file.js         # 文件上传路由
└── utils/
    ├── crypto.js       # AES 加密工具
    └── ossSign.js      # OSS 签名生成
```

## 快速开始

### 1. 安装依赖

```bash
cd miniprogram/services/base/backServer
npm install
```

### 2. 配置环境变量

复制 `.env.example` 为 `.env` 并填写配置：

```bash
cp .env.example .env
```

编辑 `.env` 文件：

```env
PORT=3000

# OSS 配置（从阿里云控制台获取）
OSS_REGION=oss-cn-hangzhou
OSS_ACCESS_KEY_ID=your_access_key_id
OSS_ACCESS_KEY_SECRET=your_access_key_secret
OSS_BUCKET=your_bucket_name
OSS_ENDPOINT=https://oss-cn-hangzhou.aliyuncs.com

# AES 加密配置（需与前端保持一致）
AES_KEY=34346F4844CB0ADBD7FCD39A15E7F7A0
AES_IV=33306116D697171D
```

### 3. 启动服务

```bash
# 生产环境
npm start

# 开发环境（自动重启）
npm run dev
```

服务将在 `http://localhost:3000` 启动。

## API 接口

### 1. 获取上传签名（加密）

**接口：** `POST /api-common-base/file/miniProgram/sign`

**请求参数：**

```json
{
  "data": "AES加密后的字符串",
  "bizType": 1
}
```

加密前的数据格式：

```json
{
  "fileSuffix": "jpg",
  "contentType": "application/x-www-form-urlencoded",
  "fileDirectory": "videoShop",
  "configIds": [5, 6]
}
```

**响应：**

```json
{
  "success": true,
  "result": "AES加密后的签名信息",
  "message": "获取签名成功"
}
```

解密后的 result 格式：

```json
{
  "signResponses": [
    {
      "channelType": 5,
      "key": "videoShop/1234567890_abc123.jpg",
      "oSSAccessKeyId": "your_access_key_id",
      "policy": "base64_encoded_policy",
      "signature": "signature_string"
    }
  ],
  "bizType": 1
}
```

### 2. 测试接口（不加密）

**接口：** `POST /api-common-base/file/miniProgram/sign/test`

**请求参数：**

```json
{
  "fileSuffix": "jpg",
  "fileDirectory": "videoShop",
  "configIds": [5, 6]
}
```

**响应：**

```json
{
  "success": true,
  "result": {
    "signResponses": [...]
  },
  "message": "获取签名成功"
}
```

### 3. 健康检查

**接口：** `GET /health`

**响应：**

```json
{
  "success": true,
  "message": "OSS Upload Service is running",
  "timestamp": "2026-04-02T10:00:00.000Z"
}
```

## 安全说明

1. **AES 加密**：所有敏感数据使用 AES-CBC 模式加密传输
2. **签名机制**：使用阿里云 OSS 标准签名算法
3. **过期时间**：签名有效期 1 小时
4. **文件大小限制**：默认限制 10MB

## 测试

使用 curl 测试接口：

```bash
# 健康检查
curl http://localhost:3000/health

# 测试签名生成（不加密）
curl -X POST http://localhost:3000/api-common-base/file/miniProgram/sign/test \
  -H "Content-Type: application/json" \
  -d '{
    "fileSuffix": "jpg",
    "fileDirectory": "videoShop",
    "configIds": [5, 6]
  }'
```

## 注意事项

1. 生产环境请妥善保管 `.env` 文件，不要提交到版本控制
2. 定期更换 OSS AccessKey
3. 根据实际需求调整文件大小限制
4. 建议配置 HTTPS 证书
5. 可以添加请求频率限制防止滥用

## 依赖说明

- `express` - Web 框架
- `body-parser` - 请求体解析
- `crypto-js` - AES 加密
- `ali-oss` - 阿里云 OSS SDK
- `cors` - 跨域支持
- `dotenv` - 环境变量管理
