<script lang="ts">
	import { t } from '../copy';

	// iPhone Safari's Home Screen step has to be done by the player.
	let { corner = false }: { corner?: boolean } = $props();
	let showing = $state(false);
	let trigger: HTMLButtonElement;
	function open() {
		showing = true;
	}
	function close() {
		showing = false;
		trigger.focus({ preventScroll: true });
	}
</script>

<button bind:this={trigger} class:corner type="button" onclick={open} aria-haspopup="dialog">
	<svg
		width="20"
		height="20"
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		stroke-width="2.6"
		stroke-linecap="round"
		stroke-linejoin="round"
		aria-hidden="true"
	>
		<path d="M3 9V3h6M15 3h6v6M21 15v6h-6M9 21H3v-6" />
	</svg>
	{t('title.fullScreen')}
</button>
{#if showing}
	<div class="veil">
		<div class="guide" role="dialog" aria-modal="true" aria-labelledby="phone-title">
			<h2 id="phone-title">{t('title.onPhone')}</h2>
			<ol>
				<li>{t('title.share')}</li>
				<li>{t('title.install')}</li>
				<li>{t('title.launch')}</li>
			</ol>
			<p>{t('title.separate')}</p>
			<button
				type="button"
				onclick={close}
				{@attach (button) => button.focus({ preventScroll: true })}
				onkeydown={(e) => {
					e.stopPropagation();
					if (e.key === 'Escape') close();
				}}>{t('title.back')}</button
			>
		</div>
	</div>
{/if}

<style>
	button {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 8px;
		min-height: 44px;
		padding: 0 14px;
		border-radius: 24px;
		background: var(--accent);
		box-shadow: 0 3px var(--accent-edge);
		color: var(--panel-ink);
		font-size: 16px;
		font-weight: 800;
	}
	.corner {
		position: absolute;
		top: calc(10px + var(--safe-top));
		right: calc(10px + var(--safe-right));
		background: var(--panel-cream);
		box-shadow: var(--hud-shadow);
	}
	.veil {
		position: fixed;
		inset: 0;
		background: rgb(45 42 50 / 52%);
		display: grid;
		z-index: 6;
	}
	.guide {
		position: absolute;
		inset: var(--safe-top) var(--safe-right) var(--safe-bottom) var(--safe-left);
		box-sizing: border-box;
		height: max-content;
		margin: auto;
		width: min(530px, calc(100% - 24px - var(--safe-left) - var(--safe-right)));
		max-height: calc(100% - 20px - var(--safe-top) - var(--safe-bottom));
		padding: 16px 20px;
		border: 0;
		border-radius: var(--radius);
		color: var(--panel-ink);
		background: var(--panel-cream);
		box-shadow: var(--hud-shadow);
		text-align: left;
		font-size: 16px;
		font-weight: 600;
		line-height: 1.3;
		overflow-y: auto;
		touch-action: pan-y;
		pointer-events: auto;
		z-index: 6;
	}
	h2 {
		font-size: 22px;
		margin: 0;
	}
	ol {
		padding-left: 22px;
		margin: 10px 0;
	}
	li + li {
		margin-top: 6px;
	}
	li::marker {
		font-weight: 800;
	}
	p {
		margin: 0 0 12px;
		font-size: 15px;
	}
	@media (orientation: landscape) {
		.guide {
			padding: 12px 16px;
		}
		h2 {
			min-height: 38px;
			padding-right: 102px;
		}
		.guide button {
			position: absolute;
			top: 8px;
			right: 14px;
			min-width: 80px;
		}
		p {
			margin-bottom: 0;
		}
	}
</style>
