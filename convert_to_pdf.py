"""
Convert DOCUMENTATION.md to a professionally styled PDF.
Uses: markdown (for MD→HTML) + built-in Python for HTML generation.
The HTML is then converted to PDF via the browser print dialog or
we generate a self-contained HTML that auto-triggers print.
"""

import markdown
import os
import sys

INPUT_FILE = os.path.join(os.path.dirname(os.path.abspath(__file__)), "DOCUMENTATION.md")
OUTPUT_HTML = os.path.join(os.path.dirname(os.path.abspath(__file__)), "DOCUMENTATION.html")
OUTPUT_PDF = os.path.join(os.path.dirname(os.path.abspath(__file__)), "DOCUMENTATION.pdf")


def md_to_styled_html(md_text):
    """Convert markdown text to a beautifully styled, print-ready HTML document."""
    
    # Convert markdown to HTML with extensions
    html_body = markdown.markdown(
        md_text,
        extensions=[
            'markdown.extensions.tables',
            'markdown.extensions.fenced_code',
            'markdown.extensions.codehilite',
            'markdown.extensions.toc',
            'markdown.extensions.nl2br',
        ],
        extension_configs={
            'markdown.extensions.codehilite': {
                'css_class': 'highlight',
                'guess_lang': False,
            }
        }
    )
    
    styled_html = f"""<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Red Life Line — Project Documentation</title>
    <style>
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=Poppins:wght@600;700;800&family=JetBrains+Mono:wght@400;500&display=swap');
        
        :root {{
            --primary: #dc2626;
            --primary-dark: #b91c1c;
            --primary-light: #fef2f2;
            --text: #1e293b;
            --text-muted: #64748b;
            --border: #e2e8f0;
            --bg: #ffffff;
            --bg-code: #f8fafc;
            --bg-table: #f1f5f9;
            --accent-blue: #3b82f6;
            --accent-green: #22c55e;
        }}
        
        * {{
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }}
        
        body {{
            font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
            color: var(--text);
            line-height: 1.7;
            font-size: 14px;
            background: var(--bg);
            padding: 0;
        }}
        
        .container {{
            max-width: 900px;
            margin: 0 auto;
            padding: 40px 50px;
        }}
        
        /* ═══ Typography ═══ */
        h1 {{
            font-family: 'Poppins', sans-serif;
            font-size: 32px;
            font-weight: 800;
            color: var(--primary);
            margin-bottom: 8px;
            padding-bottom: 12px;
            border-bottom: 3px solid var(--primary);
            line-height: 1.3;
        }}
        
        h2 {{
            font-family: 'Poppins', sans-serif;
            font-size: 22px;
            font-weight: 700;
            color: var(--primary-dark);
            margin-top: 40px;
            margin-bottom: 16px;
            padding-bottom: 8px;
            border-bottom: 2px solid var(--border);
            page-break-after: avoid;
        }}
        
        h3 {{
            font-family: 'Poppins', sans-serif;
            font-size: 17px;
            font-weight: 600;
            color: var(--text);
            margin-top: 28px;
            margin-bottom: 10px;
            page-break-after: avoid;
        }}
        
        h4 {{
            font-size: 15px;
            font-weight: 600;
            color: var(--text);
            margin-top: 20px;
            margin-bottom: 8px;
        }}
        
        p {{
            margin-bottom: 12px;
        }}
        
        blockquote {{
            border-left: 4px solid var(--primary);
            background: var(--primary-light);
            padding: 14px 20px;
            margin: 16px 0;
            border-radius: 0 8px 8px 0;
            font-style: italic;
        }}
        
        blockquote strong {{
            color: var(--primary-dark);
        }}
        
        /* ═══ Lists ═══ */
        ul, ol {{
            margin: 10px 0 16px 24px;
        }}
        
        li {{
            margin-bottom: 4px;
            line-height: 1.65;
        }}
        
        /* ═══ Code ═══ */
        code {{
            font-family: 'JetBrains Mono', 'Consolas', monospace;
            font-size: 12.5px;
            background: #f1f5f9;
            color: #be185d;
            padding: 2px 6px;
            border-radius: 4px;
            border: 1px solid #e2e8f0;
        }}
        
        pre {{
            background: #1e293b;
            color: #e2e8f0;
            padding: 18px 22px;
            border-radius: 10px;
            overflow-x: auto;
            margin: 16px 0;
            font-size: 12px;
            line-height: 1.6;
            page-break-inside: avoid;
        }}
        
        pre code {{
            background: none;
            color: inherit;
            padding: 0;
            border: none;
            font-size: 12px;
        }}
        
        /* ═══ Tables ═══ */
        table {{
            width: 100%;
            border-collapse: collapse;
            margin: 16px 0;
            font-size: 13px;
            page-break-inside: avoid;
        }}
        
        thead {{
            background: var(--primary);
            color: white;
        }}
        
        th {{
            padding: 10px 14px;
            text-align: left;
            font-weight: 600;
            font-size: 12.5px;
            text-transform: uppercase;
            letter-spacing: 0.5px;
        }}
        
        td {{
            padding: 9px 14px;
            border-bottom: 1px solid var(--border);
        }}
        
        tbody tr:nth-child(even) {{
            background: var(--bg-table);
        }}
        
        tbody tr:hover {{
            background: #e8f0fe;
        }}
        
        /* ═══ Horizontal Rules ═══ */
        hr {{
            border: none;
            border-top: 2px solid var(--border);
            margin: 32px 0;
        }}
        
        /* ═══ Links ═══ */
        a {{
            color: var(--accent-blue);
            text-decoration: none;
        }}
        
        a:hover {{
            text-decoration: underline;
        }}
        
        /* ═══ Strong & Em ═══ */
        strong {{
            font-weight: 600;
        }}
        
        /* ═══ Cover Page Styling ═══ */
        h1:first-of-type {{
            text-align: center;
            font-size: 36px;
            border-bottom: none;
            padding-bottom: 0;
            margin-bottom: 4px;
        }}
        
        /* ═══ Print Styles ═══ */
        @media print {{
            body {{
                font-size: 11pt;
                line-height: 1.5;
            }}
            
            .container {{
                max-width: 100%;
                padding: 20px 30px;
            }}
            
            h1 {{
                font-size: 26pt;
            }}
            
            h2 {{
                font-size: 18pt;
                page-break-after: avoid;
            }}
            
            h3 {{
                font-size: 14pt;
                page-break-after: avoid;
            }}
            
            pre {{
                background: #f3f4f6 !important;
                color: #1e293b !important;
                border: 1px solid #d1d5db;
                -webkit-print-color-adjust: exact;
                print-color-adjust: exact;
            }}
            
            pre code {{
                color: #1e293b !important;
            }}
            
            table {{
                font-size: 9pt;
            }}
            
            thead {{
                background: #dc2626 !important;
                -webkit-print-color-adjust: exact;
                print-color-adjust: exact;
            }}
            
            tbody tr:nth-child(even) {{
                background: #f8fafc !important;
                -webkit-print-color-adjust: exact;
                print-color-adjust: exact;
            }}
            
            .no-print {{
                display: none !important;
            }}
            
            a {{
                color: var(--accent-blue);
                text-decoration: none;
            }}
        }}
        
        /* ═══ Print Button ═══ */
        .print-bar {{
            position: fixed;
            top: 0;
            left: 0;
            right: 0;
            background: linear-gradient(135deg, #dc2626, #b91c1c);
            padding: 12px 24px;
            display: flex;
            align-items: center;
            justify-content: space-between;
            z-index: 1000;
            box-shadow: 0 2px 12px rgba(0,0,0,0.15);
        }}
        
        .print-bar span {{
            color: white;
            font-weight: 600;
            font-size: 14px;
        }}
        
        .print-btn {{
            background: white;
            color: var(--primary);
            border: none;
            padding: 10px 28px;
            border-radius: 8px;
            font-weight: 700;
            font-size: 14px;
            cursor: pointer;
            transition: transform 0.15s, box-shadow 0.15s;
        }}
        
        .print-btn:hover {{
            transform: translateY(-1px);
            box-shadow: 0 4px 12px rgba(0,0,0,0.2);
        }}
        
        .print-spacer {{
            height: 60px;
        }}
    </style>
</head>
<body>
    <div class="print-bar no-print">
        <span>Red Life Line — Documentation</span>
        <button class="print-btn" onclick="window.print()">📄 Save as PDF / Print</button>
    </div>
    <div class="print-spacer no-print"></div>
    <div class="container">
        {html_body}
    </div>
</body>
</html>"""
    
    return styled_html


def main():
    # Read the markdown file
    if not os.path.exists(INPUT_FILE):
        print(f"ERROR: {INPUT_FILE} not found!")
        sys.exit(1)
    
    with open(INPUT_FILE, 'r', encoding='utf-8') as f:
        md_text = f.read()
    
    print(f"Read {len(md_text):,} characters from DOCUMENTATION.md")
    
    # Convert to styled HTML
    styled_html = md_to_styled_html(md_text)
    
    # Write HTML file
    with open(OUTPUT_HTML, 'w', encoding='utf-8') as f:
        f.write(styled_html)
    
    print(f"Created: {OUTPUT_HTML}")
    print(f"File size: {os.path.getsize(OUTPUT_HTML):,} bytes")
    print()
    print("=" * 56)
    print("  TO SAVE AS PDF:")
    print("  1. Open DOCUMENTATION.html in your browser")
    print('  2. Click the "Save as PDF / Print" button')
    print("  3. Or press Ctrl+P and select 'Save as PDF'")
    print("=" * 56)


if __name__ == "__main__":
    main()
