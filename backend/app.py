from flask import Flask, request, jsonify, send_file
from flask_cors import CORS
import io
import pandas as pd
import requests
from bs4 import BeautifulSoup
import threading

app = Flask(__name__)
CORS(app)

# Memoria para guardar todas las compras
all_purchases = []

@app.route('/api/products', methods=['GET'])
def get_products():
    base_url = 'https://www.mercadolibre.cl/ofertas?page={page}&shipping_cost=free'
    import random, time
    user_agents = [
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/115.0.0.0 Safari/537.36',
        'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/15.1 Safari/605.1.15',
        'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/114.0.0.0 Safari/537.36',
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:102.0) Gecko/20100101 Firefox/102.0',
        'Mozilla/5.0 (iPhone; CPU iPhone OS 15_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/15.0 Mobile/15E148 Safari/604.1',
    ]
    def get_headers():
        return {
            'User-Agent': random.choice(user_agents),
            'Accept-Language': 'es-CL,es;q=0.9',
            'Referer': 'https://www.mercadolibre.cl/',
            'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
            'Connection': 'keep-alive',
        }

    # Proxies deshabilitados. Si deseas usarlos, descomenta y configura la lista y la función get_proxies.
    # proxies_list = [ ... ]
    # def get_proxies(): ...
    items = []
    for page in range(1, 3):
        url = base_url.format(page=page)
        print(f'Scraping: {url}')
        try:
            # Proxies deshabilitados. Si deseas usarlos, agrega proxies=... en requests.get
            r = requests.get(url, headers=get_headers(), timeout=10)
            if r.status_code == 403:
                print('¡Advertencia! Recibido 403 Forbidden. Cambiando User-Agent y reintentando...')
                time.sleep(random.uniform(2, 4))
                r = requests.get(url, headers=get_headers(), timeout=10)
            r.raise_for_status()
        except Exception as e:
            print(f'Error al solicitar {url}: {e}')
            continue
        soup = BeautifulSoup(r.text, 'html.parser')
        cards = soup.select('div.poly-card--grid-card')
        print(f'Página {page}: {len(cards)} artículos encontrados')
        for card in cards:
            # Delay aleatorio para evitar bloqueo
            time.sleep(random.uniform(1.2, 2.5))
            title_tag = card.select_one('a.poly-component__title')
            title = title_tag.text.strip() if title_tag else 'Sin título'
            link = title_tag['href'] if title_tag else ''
            image_tag = card.select_one('div.poly-card__portada img')
            if image_tag:
                if image_tag.has_attr('data-src'):
                    image = image_tag['data-src']
                elif image_tag.has_attr('src') and not image_tag['src'].startswith('data:'):
                    image = image_tag['src']
                else:
                    image = ''
            else:
                image = ''
            # Tomar el precio con descuento (precio actual)
            price_tag = card.select_one('span.andes-money-amount.andes-money-amount--cents-superscript .andes-money-amount__fraction')
            real_price = int(price_tag.text.replace('.', '')) if price_tag else 0
            price = int(real_price * 1.3)  # Precio de venta con 30% extra
            # Scraping de detalles y atributos deshabilitado para evitar errores 403
            description, attributes = '', []
            items.append({
                'id': len(items)+1,
                'title': title,
                'price': price,
                'real_price': real_price,
                'link': link,
                'image': image,
                'description': description,
                'attributes': attributes
            })
    print(f'Total artículos scrapeados: {len(items)}')
    return jsonify(items)

@app.route('/api/export', methods=['POST'])
def export_cart():
    data = request.json
    # Guardar la compra en memoria
    for item in data['cart']:
        all_purchases.append({
            **item,
            'buyer_name': data.get('buyer', {}).get('name', ''),
            'buyer_phone': data.get('buyer', {}).get('phone', '')
        })
    # Exportar solo la compra actual con columnas personalizadas
    df = pd.DataFrame(data['cart'])
    # Renombrar y seleccionar columnas
    df_export = pd.DataFrame({
        'Producto': df['title'] if 'title' in df.columns else '',
        'Link': df['link'] if 'link' in df.columns else '',
        'Precio Real': df['real_price'] if 'real_price' in df.columns else '',
        'Precio Venta': df['price'] if 'price' in df.columns else '',
        'Nombre Comprador': data.get('buyer', {}).get('name', ''),
        'Teléfono Comprador': data.get('buyer', {}).get('phone', ''),
        'Cantidad': df['quantity'] if 'quantity' in df.columns else 1
    })
    import datetime
    output = io.BytesIO()
    with pd.ExcelWriter(output, engine='xlsxwriter') as writer:
        df_export.to_excel(writer, index=False)
    output.seek(0)
    # Formato de nombre: compra+dia+mes+año+nombre
    now = datetime.datetime.now()
    dias = ['lunes','martes','miércoles','jueves','viernes','sábado','domingo']
    dia_semana = dias[now.weekday()]
    mes = now.strftime('%m')
    año = now.strftime('%Y')
    nombre = data.get('buyer', {}).get('name', '').replace(' ', '_') or 'sin_nombre'
    filename = f'compra_{dia_semana}_{mes}_{año}_{nombre}.xlsx'
    return send_file(output, download_name=filename, as_attachment=True)

@app.route('/api/export_all', methods=['GET'])
def export_all():
    if not all_purchases:
        return jsonify({'error': 'No hay compras registradas'}), 400
    df = pd.DataFrame(all_purchases)
    # Formato de columnas igual que compra individual
    df_export = pd.DataFrame({
        'Producto': df['title'] if 'title' in df.columns else '',
        'Link': df['link'] if 'link' in df.columns else '',
        'Precio Real': df['real_price'] if 'real_price' in df.columns else '',
        'Precio Venta': df['price'] if 'price' in df.columns else '',
        'Nombre Comprador': df['buyer_name'] if 'buyer_name' in df.columns else '',
        'Teléfono Comprador': df['buyer_phone'] if 'buyer_phone' in df.columns else '',
        'Cantidad': df['quantity'] if 'quantity' in df.columns else 1
    })
    import datetime
    output = io.BytesIO()
    with pd.ExcelWriter(output, engine='xlsxwriter') as writer:
        df_export.to_excel(writer, index=False)
    output.seek(0)
    # Formato de nombre: todas_compras+dia+mes+año.xlsx
    now = datetime.datetime.now()
    dias = ['lunes','martes','miércoles','jueves','viernes','sábado','domingo']
    dia_semana = dias[now.weekday()]
    mes = now.strftime('%m')
    año = now.strftime('%Y')
    filename = f'todas_compras_{dia_semana}_{mes}_{año}.xlsx'
    return send_file(output, download_name=filename, as_attachment=True)

if __name__ == '__main__':
    app.run(debug=True)

