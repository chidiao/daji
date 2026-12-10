const base = require('./app.json').expo;

module.exports = ({ config }) => {
  const development = process.env.APP_VARIANT === 'development';
  const suffix = development ? '.dev' : '';
  return {
    ...base,
    ...config,
    name: development ? '乡村大集 Dev' : '乡村大集',
    scheme: development ? 'xiangcundaji-dev' : 'xiangcundaji',
    ios: {
      ...base.ios,
      ...config.ios,
      bundleIdentifier: `com.xiangcundaji.app${suffix}`,
    },
    android: {
      ...base.android,
      ...config.android,
      package: `com.xiangcundaji.app${suffix}`,
    },
  };
};
