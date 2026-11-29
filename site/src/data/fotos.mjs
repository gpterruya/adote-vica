// Fotos com várias larguras (px). Usado por scripts/otimizar-midia.mjs, que
// gera public/img/<nome>-<largura>.webp a partir de originais/img/, e pelos
// componentes, para montar o `srcset` (função `foto` abaixo).
// Ao incluir ou mudar uma foto aqui, rode `npm run midia`.
export const fotos = {
	'1.webp': [400, 800], // Parceiros (computador)
	'2.webp': [400, 800], // Parceiros
	'3.webp': [400, 800], // Parceiros
	'Group-84.webp': [320, 635], // Processo de adoção
	'pet-1024x817.webp': [320, 640, 1024], // Pronto para adotar e 404
	'Group-22.webp': [300, 559], // Quem adota (fotos)
	'Group-83.webp': [300, 555], // Quem adota (bloco azul)
	'Union-1.webp': [300, 467], // Na mídia
	'portal-vipzinho.webp': [300, 467], // Na mídia
	'frame_4.webp': [300, 467], // Na mídia
	'panorama-pet-vet.webp': [300, 600], // Na mídia
};

/**
 * Atributos `src` e `srcset` de uma foto da lista acima.
 * Uso: <img {...foto('2.webp')} sizes="…" … />
 */
export function foto(arquivo) {
	const larguras = fotos[arquivo];
	if (!larguras) throw new Error(`Foto sem versões em src/data/fotos.mjs: ${arquivo}`);
	const base = arquivo.replace(/\.[a-z]+$/i, '');
	return {
		src: `/img/${base}-${Math.max(...larguras)}.webp`,
		srcset: larguras.map((w) => `/img/${base}-${w}.webp ${w}w`).join(', '),
	};
}
