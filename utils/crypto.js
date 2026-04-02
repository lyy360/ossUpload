const CryptoJS = require('crypto-js');

const KEY = process.env.AES_KEY || '34346F4844CB0ADBD7FCD39A15E7F7A0';
const IV = process.env.AES_IV || '33306116D697171D';

/**
 * AES 加密
 * @param {string} plainText - 明文
 * @returns {string} 加密后的 Base64 字符串
 */
function encryptAES(plainText) {
  const key = CryptoJS.enc.Utf8.parse(KEY);
  const iv = CryptoJS.enc.Utf8.parse(IV);

  const encrypted = CryptoJS.AES.encrypt(
    CryptoJS.enc.Utf8.parse(plainText),
    key,
    {
      iv,
      mode: CryptoJS.mode.CBC,
      padding: CryptoJS.pad.Pkcs7,
    }
  );

  return encrypted.toString();
}

/**
 * AES 解密
 * @param {string} cipherText - 密文
 * @returns {string} 解密后的明文
 */
function decryptAES(cipherText) {
  const key = CryptoJS.enc.Utf8.parse(KEY);
  const iv = CryptoJS.enc.Utf8.parse(IV);

  const decrypted = CryptoJS.AES.decrypt(cipherText, key, {
    iv,
    mode: CryptoJS.mode.CBC,
    padding: CryptoJS.pad.Pkcs7,
  });

  return decrypted.toString(CryptoJS.enc.Utf8);
}

module.exports = {
  encryptAES,
  decryptAES,
};
