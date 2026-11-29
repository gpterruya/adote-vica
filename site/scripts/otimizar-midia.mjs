// Gera as versões leves das fotos e das fontes que vão para o site.
//
//   originais/img/*    → public/img/<nome>-<largura>.webp  (várias larguras)
//   originais/fonts/*  → public/fonts/<nome>.woff2         (só os caracteres
//                                                           usados em português)
//
// Os originais ficam fora de public/ e não são publicados. Rode de novo
// sempre que trocar uma foto ou fonte, ou mudar a lista abaixo:
//   npm run midia
//
// Por que: no plano gratuito do Firebase Hosting a transferência é limitada
// a 360 MB/dia. Cada aparelho baixa só o tamanho de foto de que precisa
// (srcset), e as fontes vão em WOFF2 com só os caracteres usados.
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import subsetFont from 'subset-font';
// Larguras de cada foto: a lista fica em src/data/fotos.mjs, usada também
// pelos componentes para montar o `srcset`.
import { fotos } from '../src/data/fotos.mjs';

const raiz = new URL('..', import.meta.url).pathname;
const originais = path.join(raiz, 'originais');
const publico = path.join(raiz, 'public');
const QUALIDADE = 78;

// Caracteres mantidos nas fontes: latim básico e acentuado (português),
// aspas e travessões tipográficos, reticências, marcador e ª º.
const faixas = [
	[0x20, 0x7e],
	[0xa0, 0xff],
	[0x152, 0x153],
	[0x2013, 0x2014],
	[0x2018, 0x201e],
	[0x2022, 0x2022],
	[0x2026, 0x2026],
];
const caracteres = faixas.flatMap(([a, b]) => Array.from({ length: b - a + 1 }, (_, i) => String.fromCodePoint(a + i))).join('');

const kb = (n) => `${Math.round(n / 1024)} KB`;
let antes = 0;
let depois = 0;

fs.mkdirSync(path.join(publico, 'img'), { recursive: true });
for (const [arquivo, larguras] of Object.entries(fotos)) {
	const origem = path.join(originais, 'img', arquivo);
	const base = arquivo.replace(/\.[a-z]+$/i, '');
	antes += fs.statSync(origem).size;
	const { width } = await sharp(origem).metadata();
	for (const w of larguras) {
		const destino = path.join(publico, 'img', `${base}-${w}.webp`);
		const info = await sharp(origem)
			.resize({ width: Math.min(w, width), withoutEnlargement: true })
			.webp({ quality: QUALIDADE, effort: 6 })
			.toFile(destino);
		console.log(`img/${base}-${w}.webp  ${info.width}×${info.height}  ${kb(info.size)}`);
		if (w === Math.max(...larguras)) depois += info.size;
	}
}

fs.mkdirSync(path.join(publico, 'fonts'), { recursive: true });
for (const arquivo of fs.readdirSync(path.join(originais, 'fonts')).filter((f) => /\.(ttf|otf)$/i.test(f))) {
	const origem = fs.readFileSync(path.join(originais, 'fonts', arquivo));
	const woff2 = await subsetFont(origem, caracteres, { targetFormat: 'woff2' });
	const destino = arquivo.replace(/\.(ttf|otf)$/i, '.woff2');
	fs.writeFileSync(path.join(publico, 'fonts', destino), woff2);
	console.log(`fonts/${destino}  ${kb(origem.length)} → ${kb(woff2.length)}`);
}

console.log(`\nFotos (maior versão de cada): ${kb(antes)} → ${kb(depois)}`);
