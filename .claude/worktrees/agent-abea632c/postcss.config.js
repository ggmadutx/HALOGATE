const plugins = {
  tailwindcss: {},
};

try {
  require.resolve('autoprefixer');
  plugins.autoprefixer = {};
} catch (e) {
}

export default { plugins };
