from pathlib import Path

from jinja2 import Environment, FileSystemLoader
from weasyprint import HTML

template_dir = Path(__file__).parent.parent / "templates"
env = Environment(loader=FileSystemLoader(str(template_dir)))


def generate_quote_pdf(quote_data: dict) -> bytes:
    template = env.get_template("quote_pdf.html")
    html_content = template.render(**quote_data)
    pdf_bytes = HTML(string=html_content).write_pdf()
    return pdf_bytes
