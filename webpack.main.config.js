const path = require('path');

module.exports = {
	mode: 'development',
	entry: './src/main.ts',
	target: 'electron-main',
	module: {
		rules: [
			{
				test: /\.ts$/,
				include: /src/,
				use: 'ts-loader'
			}
		]
	},
	resolve: {
		extensions: ['.ts', '.js']
	},
	output: {
		path: path.resolve(__dirname, 'dist'),
		filename: 'main.js'
	}
};
