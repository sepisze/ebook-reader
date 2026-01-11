const path = require('path');

module.exports = {
	mode: 'development',
	entry: './src/renderer.ts',
	target: 'web',
	module: {
		rules: [
			{
				test: /\.ts$/,
				include: /src/,
				use: 'ts-loader'
			}, {
				test: /\.css$/i,
				use: ['style-loader', 'css-loader']
			}
		]
	},
	resolve: {
		extensions: ['.ts', '.js']
	},
	output: {
		path: path.resolve(__dirname, 'dist'),
		filename: 'renderer.js'
	},
	devtool: 'source-map'
};
