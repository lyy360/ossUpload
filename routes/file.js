const express = require('express');
const { encryptAES, decryptAES } = require('../utils/crypto');
const { generateOSSSign } = require('../utils/ossSign');

const router = express.Router();

/**
 * 获取文件上传签名
 * POST /api-common-base/file/miniProgram/sign
 */
router.post('/miniProgram/sign', async (req, res) => {
  try {
    const { data, bizType } = req.body;

    if (!data) {
      return res.status(400).json({
        success: false,
        message: '缺少必要参数',
      });
    }

    // 解密请求数据
    let options;
    try {
      const decryptedData = decryptAES(data);
      options = JSON.parse(decryptedData);
    } catch (error) {
      return res.status(400).json({
        success: false,
        message: '数据解密失败',
      });
    }

    // 验证必要参数
    if (!options.fileSuffix) {
      return res.status(400).json({
        success: false,
        message: '缺少文件后缀参数',
      });
    }

    // 生成 OSS 签名
    const signResponses = await generateOSSSign(options);

    // 构建响应数据
    const responseData = {
      signResponses,
      bizType: bizType || 1,
    };

    // 加密响应数据
    const encryptedResult = encryptAES(JSON.stringify(responseData));

    // 返回加密后的结果
    res.json({
      success: true,
      result: encryptedResult,
      message: '获取签名成功',
    });
  } catch (error) {
    console.error('生成签名失败:', error);
    res.status(500).json({
      success: false,
      message: '服务器内部错误',
      error: error.message,
    });
  }
});

/**
 * 测试接口 - 不加密（用于调试）
 * POST /api-common-base/file/miniProgram/sign/test
 */
router.post('/miniProgram/sign/test', async (req, res) => {
  try {
    const options = req.body;

    if (!options.fileSuffix) {
      return res.status(400).json({
        success: false,
        message: '缺少文件后缀参数',
      });
    }

    const signResponses = await generateOSSSign(options);

    res.json({
      success: true,
      result: {
        signResponses,
      },
      message: '获取签名成功',
    });
  } catch (error) {
    console.error('生成签名失败:', error);
    res.status(500).json({
      success: false,
      message: '服务器内部错误',
      error: error.message,
    });
  }
});

module.exports = router;
