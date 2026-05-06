import os
import re

projects = [
    "APFIMProject",
    "DFT Project",
    "Fun Projects",
    "ML Project",
    "MetallicGlasses Project",
    "Science communication",
    "Steels and HEA Project",
    "Superalloys Project"
]

back_btn_html = """
        <a href="../index.html" class="absolute top-0 sm:top-4 left-4 sm:left-8 inline-flex items-center text-sm font-medium text-cyan-400 hover:text-cyan-300 transition-colors group backdrop-blur-md bg-slate-900/40 px-3 py-1.5 rounded-full border border-white/10">
            <svg class="w-4 h-4 mr-1 transform group-hover:-translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 19l-7-7m0 0l7-7m-7 7h18"></path></svg>
            Back to Portfolio
        </a>
"""

cta_html = """
    <!-- Call to Action -->
    <section class="py-16 relative z-10 text-center">
        <div class="glass-panel mx-4 sm:mx-auto max-w-3xl p-8 rounded-2xl border-cyan-500/20 shadow-[0_0_30px_rgba(6,182,212,0.1)]">
            <h2 class="text-2xl font-bold font-serif text-white mb-4">Interested in this research?</h2>
            <p class="text-slate-400 mb-8">If you'd like to discuss these findings, collaborate, or learn more about the methodologies used, feel free to reach out.</p>
            <a href="../index.html#contact" class="inline-block px-8 py-3 rounded-full bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-medium shadow-[0_0_15px_rgba(6,182,212,0.4)] hover:shadow-[0_0_25px_rgba(6,182,212,0.6)] transition-all hover:-translate-y-1">Get in Touch</a>
        </div>
    </section>

"""

for proj in projects:
    filepath = os.path.join(proj, 'index.html')
    if not os.path.exists(filepath):
        continue
        
    with open(filepath, 'r') as f:
        content = f.read()

    # 1. Back button (Insert after <div class="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center pt-20">)
    if 'Back to Portfolio' not in content:
        content = re.sub(
            r'(<div class="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center pt-20">)',
            r'\1' + back_btn_html,
            content
        )

    # 2. Carousel auto-play and bg-gray-200 fix
    content = content.replace('bg-gray-200 group', 'bg-slate-800/80 group')
    content = re.sub(
        r'}\s*"\s*class="relative"',
        '} " x-init="setInterval(() => next(), 4000)" class="relative"',
        content
    )

    # 3. Call to Action (Insert right before <!-- Footer -->)
    if 'Interested in this research' not in content:
        content = content.replace('<!-- Footer -->', cta_html + '<!-- Footer -->')

    with open(filepath, 'w') as f:
        f.write(content)

print("Subpages enhanced successfully.")
