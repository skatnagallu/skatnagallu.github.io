import glob
import re
import os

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

tailwind_config_old = """    <script>
        tailwind.config = {
            theme: {
                extend: {
                    colors: {
                        primary: '#0f172a', /* Slate 900 */
                        secondary: '#334155', /* Slate 700 */
                        accent: '#0284c7', /* Sky 600 */
                        background: '#f8fafc', /* Slate 50 */
                    },
                    fontFamily: {
                        sans: ['Inter', 'sans-serif'],
                        serif: ['Merriweather', 'serif'],
                    }
                }
            }
        }
    </script>"""

tailwind_config_new = """    <script>
        tailwind.config = {
            theme: {
                extend: {
                    colors: {
                        primary: '#e2e8f0',
                        secondary: '#94a3b8',
                        accent: '#0ea5e9',
                        background: '#0f172a',
                    },
                    fontFamily: {
                        sans: ['Inter', 'sans-serif'],
                        serif: ['Outfit', 'sans-serif'],
                    }
                }
            }
        }
    </script>"""

for proj in projects:
    filepath = os.path.join(proj, 'index.html')
    if not os.path.exists(filepath):
        continue
        
    with open(filepath, 'r') as f:
        content = f.read()
        
    # Update tailwind config
    content = content.replace(tailwind_config_old, tailwind_config_new)
    
    # Body text color
    content = content.replace('text-slate-800', 'text-slate-300')
    
    # Navbar
    content = re.sub(
        r'<nav class="fixed w-full z-50 bg-white/90 glass shadow-md backdrop-blur transition-all duration-300">',
        '<nav class="fixed w-full z-50 glass-nav shadow-lg border-b border-white/10 transition-all duration-300">',
        content
    )
    content = content.replace('text-primary font-serif', 'text-white font-serif')
    
    # Hero section (remove bg-slate-900 to let body background show or just keep it)
    content = re.sub(
        r'<header class="relative pt-24 pb-12 bg-slate-900 overflow-hidden">',
        '<header class="relative pt-24 pb-12 bg-slate-900/80 border-b border-white/10 overflow-hidden backdrop-blur-md">',
        content
    )
    
    # Sections backgrounds
    content = content.replace('bg-white/90 backdrop-blur-sm', 'relative z-10 glass-panel mx-4 sm:mx-8 my-8 rounded-2xl')
    content = content.replace('bg-slate-50/80 glass', 'relative z-10 glass-panel mx-4 sm:mx-8 my-8 rounded-2xl')
    
    # Text colors
    content = content.replace('text-primary', 'text-white')
    content = content.replace('text-gray-700', 'text-slate-300')
    content = content.replace('text-gray-900', 'text-slate-200')
    content = content.replace('text-gray-600', 'text-slate-400')
    content = content.replace('text-gray-500', 'text-slate-400')
    
    # Publications specific
    content = content.replace('border-gray-200', 'border-white/10')
    content = content.replace('hover:border-accent', 'hover:border-cyan-400')
    content = content.replace('group-hover:text-accent', 'group-hover:text-cyan-400')
    content = content.replace('text-accent', 'text-cyan-400')
    
    # Fix the carousel dots color text-accent -> bg-cyan-400
    content = content.replace('bg-accent w-6', 'bg-cyan-400 w-6')
    
    # Footer
    content = re.sub(
        r'<footer class="bg-primary text-white py-12 text-center text-sm">',
        '<footer class="relative z-10 bg-slate-900/80 border-t border-white/10 text-white py-12 text-center text-sm">',
        content
    )
    
    # Fix body inline style to have dark overlay
    content = re.sub(
        r'(body\s*\{\s*background-image:\s*url\([^)]+\);\s*background-attachment:\s*fixed;\s*background-size:\s*cover;\s*background-position:\s*center;\s*\})',
        r'\1\n        body::before {\n            content: "";\n            position: fixed;\n            top: 0; left: 0; width: 100%; height: 100%;\n            background: rgba(15, 23, 42, 0.85);\n            z-index: -1;\n        }',
        content
    )

    with open(filepath, 'w') as f:
        f.write(content)

