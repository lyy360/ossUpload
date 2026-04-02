const OSS = require('ali-oss');
const crypto = require('crypto');

/**
 * 生成随机文件名
 * @param {string} suffix - 文件后缀
 * @returns {string} 文件名
 */
function generateFileName(suffix) {
  const timestamp = Date.now();
  const random = crypto.randomBytes(8).toString('hex');
  return `${timestamp}_${random}.${suffix}`;
}

/**
 * 生成 OSS 上传签名
 * @param {Object} options - 配置选项
 * @param {string} options.fileSuffix - 文件后缀
 * @param {string} options.fileDirectory - 文件目录
 * @param {Array} options.configIds - 配置ID（用于多渠道支持）
 * @returns {Object} 签名信息
 */
async function generateOSSSign(options) {
  const { fileSuffix, fileDirectory = 'videoShop', configIds = [5, 6] } = options;

  // 初始化 OSS 客户端
  const client = new OSS({
    region: process.env.OSS_REGION,
    accessKeyId: process.env.OSS_ACCESS_KEY_ID,
    accessKeySecret: process.env.OSS_ACCESS_KEY_SECRET,
    bucket: process.env.OSS_BUCKET,
  });

  // 生成文件路径
  const fileName = generateFileName(fileSuffix);
  const key = `${fileDirectory}/${fileName}`;

  // 设置过期时间（1小时）
  const expiration = new Date(Date.now() + 3600 * 1000).toISOString();

  // 构建 Policy
  const policyString = JSON.stringify({
    expiration,
    conditions: [
      ['content-length-range', 0, 10485760], // 限制文件大小 10MB
      { bucket: process.env.OSS_BUCKET },
      { key },
    ],
  });

  // Base64 编码 Policy
  const policy = Buffer.from(policyString).toString('base64');

  // 使用 AccessKeySecret 对 Policy 进行签名
  const signature = crypto
    .createHmac('sha1', process.env.OSS_ACCESS_KEY_SECRET)
    .update(policy)
    .digest('base64');

  // 返回多个配置（支持主备 OSS）
  const signResponses = configIds.map((configId) => ({
    channelType: configId,
    key,
    oSSAccessKeyId: process.env.OSS_ACCESS_KEY_ID,
    policy,
    signature,
  }));

  return signResponses;
}

module.exports = {
  generateOSSSign,
};
