import re

with open('index.html', 'r') as f:
    content = f.read()

# Update Projects section
content = re.sub(
    r'<section id="projects".*?>',
    '<section id="projects" class="py-20 relative z-10">',
    content
)

content = re.sub(
    r'<h2 class="text-3xl font-bold font-serif text-primary(.*?)</h2',
    r'<h2 class="text-3xl font-bold font-serif text-white\1</h2',
    content
)

content = content.replace('text-center text-gray-600 mb-12', 'text-center text-slate-400 mb-12')

# Project cards
content = re.sub(
    r'class="group block bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-2"',
    'class="group block glass-panel rounded-xl overflow-hidden shadow-[0_4px_20px_rgba(0,0,0,0.3)] hover:shadow-[0_0_25px_rgba(6,182,212,0.2)] hover:border-cyan-500/30 transition-all duration-300 hover:-translate-y-2"',
    content
)

content = re.sub(
    r'<h3 class="text-xl font-bold text-primary group-hover:text-accent transition-colors">',
    '<h3 class="text-xl font-bold text-white group-hover:text-cyan-400 transition-colors">',
    content
)

content = re.sub(
    r'<p class="mt-2 text-gray-600 text-sm line-clamp-3">',
    '<p class="mt-2 text-slate-400 text-sm line-clamp-3">',
    content
)

# Publications section
content = re.sub(
    r'<section id="publications".*?>',
    '<section id="publications" class="py-20 relative z-10">',
    content
)

# Publication items
content = re.sub(
    r'class="flex flex-col md:flex-row gap-4 p-4 rounded-lg hover:bg-slate-50 transition-colors border-l-4 border-transparent hover:border-accent"',
    'class="flex flex-col md:flex-row gap-4 p-4 rounded-lg hover:bg-white/5 transition-colors border-l-4 border-transparent hover:border-cyan-400"',
    content
)

content = re.sub(
    r'<p class="text-lg font-medium text-gray-900">',
    '<p class="text-lg font-medium text-slate-200">',
    content
)

content = re.sub(
    r'<p class="text-gray-600 mt-1">',
    '<p class="text-slate-400 mt-1 font-light">',
    content
)

content = re.sub(
    r'text-accent hover:text-sky-800',
    'text-cyan-400 hover:text-cyan-300',
    content
)

# Footer
content = re.sub(
    r'<footer id="contact" class="bg-primary text-white pt-20 pb-10">',
    '<footer id="contact" class="relative bg-slate-900/80 border-t border-white/10 text-white pt-20 pb-10 z-10">',
    content
)

content = re.sub(
    r'group-hover:bg-accent',
    'group-hover:bg-cyan-500',
    content
)

with open('index.html', 'w') as f:
    f.write(content)

