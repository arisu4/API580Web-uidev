const PROXY_CONFIG = [
  {
    context: ['/api/**'],
    target: 'http://3.107.250.43',
    secure: false,
    changeOrigin: true,
    logLevel: 'debug'
  }
];

module.exports = PROXY_CONFIG;
