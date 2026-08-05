'use strict';
/*global LZString, StylusRenderer, less, sass, usercssMeta, documentPictureInPicture*/

import ace from 'ace-builds/src-min-noconflict/ace.js';

import 'ace-builds/src-min-noconflict/ext-language_tools.js';
import 'ace-builds/src-min-noconflict/ext-settings_menu.js';
import 'ace-builds/src-min-noconflict/ext-searchbox.js';
import 'ace-builds/src-min-noconflict/ext-keybinding_menu.js';
import 'ace-builds/src-min-noconflict/ext-prompt.js';

import 'ace-builds/src-min-noconflict/snippets/css.js';

import 'ace-builds/src-min-noconflict/mode-json5.js';
import 'ace-builds/src-min-noconflict/mode-css.js';
import 'ace-builds/src-min-noconflict/mode-stylus.js';
import 'ace-builds/src-min-noconflict/mode-less.js';
import 'ace-builds/src-min-noconflict/mode-sass.js';
import 'ace-builds/src-min-noconflict/mode-scss.js';

import 'ace-builds/src-min-noconflict/keybinding-emacs.js';
import 'ace-builds/src-min-noconflict/keybinding-sublime.js';
import 'ace-builds/src-min-noconflict/keybinding-vim.js';
import 'ace-builds/src-min-noconflict/keybinding-vscode.js';

import 'ace-builds/src-min-noconflict/theme-tomorrow_night_bright.js';

import './ext-statusbar2.js';

const aceEditorSetting = {
	theme: 'ace/theme/tomorrow_night_bright',
	mode: 'ace/mode/css',
	fontSize: 16,
	wrap: true,
	printMargin: false,
	useSoftTabs: false,
	tabSize: 4,
	cursorStyle: 'smooth',
	keyboardHandler: 'ace/keyboard/vscode',
	enableBasicAutocompletion: true,
	enableLiveAutocompletion: true,
	autoScrollEditorIntoView: true,
	scrollPastEnd: 1,
	customScrollbar: true,
	animatedScroll: true,
	useSvgGutterIcons: true,
	showFoldedAnnotations: true,
	fadeFoldWidgets: true,
	enableSnippets: true,
	useWorker: true
};

const editor = ace.edit('input-editor', aceEditorSetting);
const editor2 = ace.edit('output-editor', aceEditorSetting);
editor2.setOptions({
	readOnly: true
});

if (localStorage.getItem('options')) {
	loadOptions();
}

ace.require('ace/ext/settings_menu').init(editor);
editor.commands.addCommands([{
	name: 'showSettingsMenu',
	bindKey: { win: 'Ctrl-q', mac: 'Ctrl-q' },
	exec: function (a) {
		a.showSettingsMenu();
		customOptions();
	},
	readOnly: true
}]);

ace.require('ace/ext/settings_menu').init(editor2);
editor2.commands.addCommands([{
	name: 'showSettingsMenu',
	bindKey: { win: 'Ctrl-q', mac: 'Ctrl-q' },
	exec: function (editor2) {
		editor2.showSettingsMenu();
		customOptions();
	},
	readOnly: true
}]);

const settings = document.getElementById('settings');

settings.onclick = () => {
	editor.showSettingsMenu();
	customOptions();
};

const settings2 = document.getElementById('settings2');

settings2.onclick = () => {
	editor2.showSettingsMenu();
	customOptions();
};

const inputStatusbar = document.getElementById('input-statusbar');
const outputStatusbar = document.getElementById('output-statusbar');
const statusBar = ace.require('ace/ext/statusbar2').StatusBar;

new statusBar(editor, inputStatusbar);
new statusBar(editor2, outputStatusbar);

const url = new URL(location);
const params = url.searchParams;
const paramCode = params.get('code');
let paramC = params.get('c');

const preprocessor = document.getElementById('container').getAttribute('preprocessor');

if (paramCode !== null) {
	editor.session.setValue(paramCode);
}
else if (paramC !== null) {
	paramC = LZString.decompressFromEncodedURIComponent(paramC);
	editor.session.setValue(paramC);
}
else if (localStorage.getItem('codeStylus') !== null && preprocessor === 'stylus') {
	editor.session.setValue(localStorage.getItem('codeStylus'));
}
else if (localStorage.getItem('codeLess') !== null && preprocessor === 'less') {
	editor.session.setValue(localStorage.getItem('codeLess'));
}
else if (localStorage.getItem('codeScss') !== null && preprocessor === 'scss') {
	editor.session.setValue(localStorage.getItem('codeScss'));
}
else if (localStorage.getItem('codeSass') !== null && preprocessor === 'sass') {
	editor.session.setValue(localStorage.getItem('codeSass'));
}
else if (localStorage.getItem('codeUsercss') !== null && preprocessor === 'usercss') {
	editor.session.setValue(localStorage.getItem('codeUsercss'));
}

//* lang
function editorMode(mode) {
	editor.session.setMode(mode);
}

if (preprocessor === 'stylus') {
	editorMode('ace/mode/stylus');

	const update = () => {
		new StylusRenderer(editor.getValue()).render((err, code) => {
			if (err) {
				editor2.session.setValue(String(err));
			} else {
				editor2.session.setValue(code);
			}
		});
		localStorage.setItem('codeStylus', editor.getValue());
	};

	update();
	editor.session.on('change', () => update());
	deleteSearchParamsOnChange();
}
else if (preprocessor === 'less') {
	editorMode('ace/mode/less');
	lessVersion();

	const update = () => {
		less.render(editor.getValue()).then((code) => {
			editor2.session.setValue(code.css);
		},
			(err) => {
				editor2.session.setValue(String(err));
			});
		localStorage.setItem('codeLess', editor.getValue());
	};

	update();
	editor.session.on('change', () => update());
	deleteSearchParamsOnChange();
}
else if (preprocessor === 'scss') {
	editorMode('ace/mode/scss');
	sassVersion();

	const update = () => {
		const code = editor.getValue();
		try {
			const scss = sass.compileString(code, { syntax: 'scss' });
			editor2.session.setValue(scss.css);
		} catch (err) {
			editor2.session.setValue(String(err));
		}
		localStorage.setItem('codeScss', editor.getValue());
	};

	update();
	editor.session.on('change', () => update());
	deleteSearchParamsOnChange();
}
else if (preprocessor === 'sass') {
	sassVersion();
	editorMode('ace/mode/sass');

	const update = () => {
		const code = editor.getValue();
		try {
			const sassCode = sass.compileString(code, { syntax: 'indented' });
			editor2.session.setValue(sassCode.css);
		} catch (err) {
			editor2.session.setValue(String(err));
		}
		localStorage.setItem('codeSass', editor.getValue());
	};

	update();
	editor.session.on('change', () => update());
	deleteSearchParamsOnChange();
}
else if (preprocessor === 'usercss') {
	editorMode('ace/mode/less');
	editor2.session.setMode('ace/mode/json5');

	const update = () => {
		const code = editor.getValue();
		try {
			const metadata = usercssMeta.parse(code);
			const jsonUserCss = JSON.stringify(metadata, null, '\t');
			editor2.session.setValue(jsonUserCss);
		} catch (err) {
			editor2.session.setValue(String(err));
		}
		localStorage.setItem('codeUsercss', code);
	};

	update();
	editor.session.on('change', () => update());
	deleteSearchParamsOnChange();
}

function deleteSearchParamsOnChange() {
	editor.session.on('change', () => {
		url.searchParams.delete('c');
		history.pushState({}, '', url);
	});
}

function lessVersion() {
	const version = less.version.join('.');
	document.getElementById('version').innerText += ' v' + version;
}

function sassVersion() {
	const version = sass.info.split('\t')[1];
	document.getElementById('version').innerText += ' v' + version;
}

//* length
const lengthStatusBar = document.getElementById('length');
const lengthStatusBar2 = document.getElementById('length2');

function codeLength(e) {
	e = new TextEncoder().encode(e.getValue()).length;
	return new Intl.NumberFormat().format(e);
}

function updateLengthStatusBar() {
	lengthStatusBar.innerHTML = codeLength(editor);
	lengthStatusBar2.innerHTML = codeLength(editor2);
}

updateLengthStatusBar();
editor.session.on('change', () => updateLengthStatusBar());
editor2.session.on('change', () => updateLengthStatusBar());

//* share
const shareBtn = document.getElementById('share');

shareBtn.onclick = () => {
	const decodeurl = LZString.compressToEncodedURIComponent(editor.getValue());
	url.searchParams.set('c', decodeurl);
	history.pushState({}, '', url);
	navigator.clipboard.writeText(url);
};

//* save
const downloadToFile = (content, filename, contentType) => {
	const a = document.createElement('a');
	const file = new Blob([content], { type: contentType });
	a.href = URL.createObjectURL(file);
	a.download = filename;
	a.click();
	URL.revokeObjectURL(a.href);
};

let fileExtension;
switch (preprocessor) {
	case 'stylus':
		fileExtension = 'styl';
		break;
	case 'usercss':
		fileExtension = 'user.css';
		break;
	default:
		fileExtension = preprocessor;
}

const saveInput = () => downloadToFile(editor.getValue(), 'style.' + fileExtension, 'text/plain;charset=UTF-8');
document.getElementById('save').addEventListener('click', () => saveInput());

editor.commands.addCommands([{
	name: 'saveFile',
	bindKey: { win: 'Ctrl-s', mac: 'Ctrl-s' },
	exec: () => saveInput(),
	readOnly: true
}]);

const saveOutput = () => downloadToFile(editor2.getValue(), 'style.css', 'text/plain;charset=UTF-8');
document.getElementById('save2').addEventListener('click', () => saveOutput());

editor2.commands.addCommands([{
	name: 'saveFile',
	bindKey: { win: 'Ctrl-s', mac: 'Ctrl-s' },
	exec: () => saveOutput(),
	readOnly: true
}]);

//* open in popup
const popupBtn = document.getElementById('popup');

popupBtn.addEventListener('click', () => {
	window.open(window.location, 'mozillaWindow', 'popup');
});

const isInStandaloneMode = (window.matchMedia('(display-mode: standalone)').matches) || (window.navigator.standalone) || (window.navigator.windowControlsOverlay && window.navigator.windowControlsOverlay.visible) || document.referrer.includes('android-app://');

if (!window.opener && !isInStandaloneMode) {
	popup.classList.remove('hide');
}

//* open in fullscreen
const fullscreenBtn = document.getElementById('fullscreen');

fullscreenBtn.addEventListener('click', () => {
	if (!document.fullscreenElement) {
		const el = document.documentElement;

		if (el.requestFullscreen) {
			el.requestFullscreen();
		} else if (el.webkitRequestFullscreen) { // Safari
			el.webkitRequestFullscreen();
		}
	} else {
		if (document.exitFullscreen) {
			document.exitFullscreen();
		} else if (document.webkitExitFullscreen) {
			document.webkitExitFullscreen();
		}
	}
});

//* resizer
const leftEditor = document.getElementById('input');
const rightEditor = document.getElementById('output');
const resizeHandle = document.getElementById('resizer');
let rw;

if (localStorage.getItem('resize') !== null) {
	rw = localStorage.getItem('resize');
	leftEditor.style.width = 100 - rw + '%';
	rightEditor.style.width = rw + '%';
}

function initialiseResize() {
	window.addEventListener('mousemove', startResizing, false);
	window.addEventListener('mouseup', stopResizing, false);
}

function startResizing(e) {
	let size = (window.innerWidth - e.clientX) / window.innerWidth * 100;

	if (size > 99.8) size = 100;
	if (size < 0.2) size = 0;

	rw = size;
	leftEditor.style.width = 100 - rw + '%';
	rightEditor.style.width = rw + '%';
}

function stopResizing() {
	window.removeEventListener('mousemove', startResizing, false);
	window.removeEventListener('mouseup', stopResizing, false);

	editor.resize();
	editor2.resize();

	localStorage.setItem('resize', rw);
}

resizeHandle.addEventListener('mousedown', initialiseResize, false);

resizeHandle.addEventListener('dblclick', () => {
	rightEditor.style.width = '';
	leftEditor.style.width = '';

	editor.resize();
	editor2.resize();

	window.localStorage.removeItem('resize');
});

//* Save Settings
function saveOptions() {
	const options = editor.getOptions();
	const options2 = editor2.getOptions();

	localStorage.setItem('options', JSON.stringify(options));
	localStorage.setItem('options2', JSON.stringify(options2));
}

function resetOptions() {
	localStorage.removeItem('options');
	localStorage.removeItem('options2');
}

function loadOptions() {
	const rawOptions = localStorage.getItem('options');
	const rawOptions2 = localStorage.getItem('options2');

	const options = JSON.parse(rawOptions);
	const options2 = JSON.parse(rawOptions2);

	editor.setOptions(options);
	editor2.setOptions(options2);
}

function customOptions() {
	const settingsMode = document.querySelector('#controls > tr:first-child');
	settingsMode.classList.add('hide');

	const settingsTheme = document.querySelector('#controls > tr:nth-child(2)');
	settingsTheme.classList.add('hide');

	const settingsMenu = document.getElementById('controls');
	const settingsMenuBtns = document.querySelectorAll('#controls button');

	settingsMenu.addEventListener('change', saveOptions);
	settingsMenuBtns.forEach((button) => {
		button.addEventListener('click', saveOptions);
	});

	const button = document.createElement('button');

	button.innerText = 'Reset to default settings';
	button.title = 'Restore default settings for both editors';

	button.addEventListener('click', () => {
		resetOptions();
		location.reload();
	});

	settingsMenu.appendChild(button);
}

document.getElementById('container').classList.remove("loading");
