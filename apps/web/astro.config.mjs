import starlight from '@astrojs/starlight'
import { defineConfig } from 'astro/config'
import starlightLinksValidator from 'starlight-links-validator'

export default defineConfig({
	site: 'https://cyberuni.github.io',
	// A PR preview builds under its own base, passed in SITE_BASE. The workflow moves hard-coded links there.
	base: process.env.SITE_BASE ?? '/cyber-sdd',
	integrations: [
		starlight({
			title: 'cyber-sdd',
			// It runs inside the build, before the preview workflow moves links into the preview, so a preview skips it.
			plugins: process.env.SITE_BASE ? [] : [starlightLinksValidator()],
			social: [
				{
					icon: 'github',
					label: 'GitHub',
					href: 'https://github.com/cyberuni/cyber-sdd',
				},
			],
			sidebar: [
				{
					label: 'SDD',
					items: [
						{ label: 'Overview', link: '/sdd/overview/' },
						{ label: 'Spec-Driven Development', link: '/sdd/spec-driven-development/' },
						{ label: 'Test-Driven Development', link: '/sdd/test-driven-development/' },
						{ label: 'Use Case', link: '/sdd/use-case/' },
						{ label: 'Scenario', link: '/sdd/scenario/' },
						{ label: 'Control Flow', link: '/sdd/control-flow/' },
						{ label: 'Spec Dependencies', link: '/sdd/spec-dependencies/' },
						{ label: 'Metaphor', link: '/sdd/metaphor/' },
						{ label: 'SDD v2: Judged Tests', link: '/sdd/judged-tests/' },
						{ label: 'SDD v2: TDD Mode', link: '/sdd/tdd-mode/' },
					],
				},
				{
					label: 'ACED',
					items: [
						{ label: 'Overview', link: '/aced/overview/' },
						{ label: 'run', link: '/aced/run/' },
						{ label: 'report', link: '/aced/report/' },
						{ label: 'compare', link: '/aced/compare/' },
						{ label: 'bench', link: '/aced/bench/' },
						{ label: 'enhance', link: '/aced/enhance/' },
						{ label: 'add-scenario', link: '/aced/add-scenario/' },
						{ label: 'define-skill', link: '/aced/define-skill/' },
						{ label: 'define-agent', link: '/aced/define-agent/' },
						{ label: 'skillify', link: '/aced/skillify/' },
						{ label: 'contribute-skill', link: '/aced/contribute-skill/' },
						{ label: 'init-aced', link: '/aced/init-aced/' },
					],
				},
				{
					label: 'Quill',
					items: [
						{ label: 'Overview', link: '/quill/overview/' },
						{ label: 'Production Chain', link: '/quill/production-chain/' },
						{ label: 'Doc Eval Model', link: '/quill/doc-eval-model/' },
						{ label: 'Builder Spec', link: '/quill/quill-builder-spec/' },
						{ label: 'Builder Impl', link: '/quill/quill-builder-impl/' },
						{ label: 'init-quill', link: '/quill/init-quill/' },
					],
				},
			],
			components: {
				MarkdownContent: './src/components/MarkdownContent.astro',
			},
			editLink: {
				baseUrl: 'https://github.com/cyberuni/cyber-sdd/edit/main/apps/web/',
			},
		}),
	],
})
