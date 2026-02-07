import * as FileSystem from 'expo-file-system/legacy';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { Platform } from 'react-native';
import { Document } from './db';
import i18n from './i18n';
import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_DIR_KEY = 'saf_download_dir_uri';

const formatAmount = (val: any, currency: string) => {
    const num = Number(val) || 0;
    return num.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, " ") + ' ' + currency;
};

const getStyles = (template: string = 'standard') => {
    const base = `
        body { font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; padding: 40px; color: #333; margin: 0; }
        .header-top { display: flex; justify-content: space-between; margin-bottom: 30px; }
        .title { font-size: 28px; font-weight: bold; color: #333; }
        .meta { text-align: right; }
        .meta-item { margin-bottom: 3px; }
        .label { font-weight: bold; color: #666; font-size: 10px; text-transform: uppercase; letter-spacing: 1px; }
        .client-section { margin-bottom: 30px; padding: 15px; border-radius: 6px; }
        .client-name { font-size: 16px; font-weight: bold; margin-bottom: 3px; }
        .client-address { white-space: pre-wrap; color: #555; line-height: 1.3; font-size: 13px; }
        table { width: 100%; border-collapse: collapse; margin-bottom: 30px; }
        th { text-align: left; border-bottom: 2px solid #333; padding: 8px 0; color: #333; font-size: 10px; text-transform: uppercase; }
        td { padding: 10px 0; border-bottom: 1px solid #eee; font-size: 12px; }
        .summary-container { display: flex; flex-direction: column; align-items: flex-end; width: 100%; margin-top: 10px; }
        .totals { width: 220px; }
        .total-row { display: flex; justify-content: space-between; margin-bottom: 6px; font-size: 13px; }
        .total-final { font-size: 16px; font-weight: bold; border-top: 2px solid #333; padding-top: 8px; margin-top: 8px; color: #000; }
        .footer { margin-top: 50px; text-align: center; color: #777; font-size: 10px; border-top: 1px solid #eee; padding-top: 15px; }
    `;

    if (template === 'minimal') {
        return base + `
            body { font-family: 'Georgia', serif; }
            .client-section { background: transparent; padding: 0; border-left: 1px solid #eee; padding-left: 15px; border-radius: 0; }
            th { border-bottom: 1px solid #eee; font-weight: 400; color: #999; }
            .total-final { border-top: 1px solid #eee; }
            .title { font-family: 'Helvetica', sans-serif; letter-spacing: 2px; }
        `;
    }

    if (template === 'modern') {
        return base + `
            .title { color: #3b82f6; font-family: 'Verdana', sans-serif; }
            .client-section { background: #f0f9ff; border-radius: 12px; border: 1px solid #bae6fd; }
            th { border-bottom: 3px solid #3b82f6; color: #0369a1; font-weight: 800; }
            td { border-bottom: 1px dashed #e0f2fe; }
            .total-final { border-top: 3px solid #3b82f6; color: #1e3a8a; }
        `;
    }

    if (template === 'corporate') {
        return base + `
            .header-top { border-bottom: 2px solid #334155; padding-bottom: 20px; }
            .client-section { border: 1px solid #e2e8f0; background: #fff; border-radius: 4px; }
            th { background: #334155; color: #fff; padding: 10px; border-bottom: none; }
            td { padding: 10px; border-bottom: 1px solid #f1f5f9; }
            .total-final { border-top: 2px double #334155; padding-top: 10px; }
        `;
    }

    if (template === 'bold') {
        return base + `
            .title { font-size: 44px; text-transform: uppercase; margin-top: -10px; background: #000; color: #fff; padding: 5px 15px; display: inline-block; }
            .header-top { flex-direction: row-reverse; align-items: flex-end; }
            .client-section { border-left: 12px solid #000; background: #f3f3f3; border-radius: 0; }
            th { border-bottom: 4px solid #000; font-size: 12px; font-weight: 900; }
            .total-final { font-size: 24px; border-top: 6px solid #000; }
        `;
    }

    return base + `
        .client-section { background: #f9f9f9; }
    `;
};

const generateHtml = (doc: Document, settings: any) => {
    const client = JSON.parse(doc.client_json);
    const items = JSON.parse(doc.items_json);
    const totals = JSON.parse(doc.totals_json);
    const template = settings.pdfTemplate || 'standard';

    const itemsRows = items.map((item: any) => {
        const qtyDisplay = (item.quantity === '' || item.quantity === undefined) ? '' : item.quantity;
        const unitPrice = Number(item.unitPrice || 0);
        const qty = (item.quantity === '' || item.quantity === undefined) ? 1 : Number(item.quantity);
        const lineTotal = qty * unitPrice;

        return `
            <tr>
            <td>
                <div style="font-weight: bold;">${item.description}</div>
                ${(totals.taxEnabled !== false && item.taxable === false) ? `<span style="color: #999; font-size: 9px; font-style: italic;">(${i18n.locale.startsWith('fr') ? 'Exonéré de TVA' : 'Tax Exempt'})</span>` : ''}
            </td>
            <td style="text-align: right;">${qtyDisplay}</td>
            <td style="text-align: right;">${unitPrice.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, " ")}</td>
            <td style="text-align: right;">${lineTotal.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, " ")}</td>
            </tr>
        `;
    }).join('');

    const logoHtml = settings.logoBase64 ? `<img src="${settings.logoBase64}" style="max-height: 60px; max-width: 150px; margin-bottom: 10px;" />` : '';
    const headerHtml = settings.headerBase64 ? `<img src="${settings.headerBase64}" style="width: 100%;" />` : '';
    const footerImageHtml = settings.footerBase64 ? `<img src="${settings.footerBase64}" style="width: 100%; margin-top: 20px;" />` : '';

    const defaultFooterText = `
        <div>${settings.name || ''}</div>
        <div>${settings.address || ''}</div>
        <div>${settings.email || ''} ${settings.phone ? `| Tél: ${settings.phone}` : ''} ${settings.vatNumber ? `| TVA: ${settings.vatNumber}` : ''}</div>
        <div style="margin-top: 5px;">${settings.legalInfo || ''}</div>
    `;

    const notesHtml = doc.notes ? `
        <div style="margin-top: 15px; padding: 10px; background: #fefefe; border-left: 3px solid #eee; font-size: 11px; color: #555;">
            <div class="label" style="margin-bottom: 5px;">${i18n.t('editor.notesLabel') || 'Notes'}</div>
            <div style="white-space: pre-wrap; line-height: 1.4;">${doc.notes}</div>
        </div>
    ` : '';

    return `
    <html>
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <style>${getStyles(template)}</style>
      </head>
      <body>
        ${headerHtml}
        <div class="content">
            <div class="header-top">
                <div>
                    ${logoHtml}
                    <div class="title">${doc.type === 'INVOICE' ? i18n.t('editor.invoice') : i18n.t('editor.proforma')}</div>
                    <div style="margin-top: 3px; color: #666; font-size: 13px;">${doc.number}</div>
                </div>
                <div class="meta">
                    <div class="meta-item">
                        <div class="label">${i18n.t('editor.date')}</div>
                        <div style="font-size: 13px;">${doc.date}</div>
                    </div>
                </div>
            </div>

            <div class="client-section">
                <div class="label" style="margin-bottom: 8px;">${i18n.t('editor.clientSection')}</div>
                <div class="client-name">${client.name || 'Client'}</div>
                <div class="client-address">${client.address || ''}</div>
                <div style="margin-top: 3px; font-size: 11px; color: #555;">
                    ${client.phone ? `Tél: ${client.phone} | ` : ''}${client.email || ''}
                </div>
                <div style="margin-top: 3px; font-size: 11px;">${client.vatNumber ? `TVA: ${client.vatNumber}` : ''}</div>
            </div>

            <table>
                <thead>
                    <tr>
                        <th style="width: 50%">Description</th>
                        <th style="text-align: right;">${i18n.t('editor.qtyLabel')}</th>
                        <th style="text-align: right;">${i18n.t('editor.priceLabel')}</th>
                        <th style="text-align: right;">Total HT</th>
                    </tr>
                </thead>
                <tbody>
                    ${itemsRows}
                </tbody>
            </table>

            ${notesHtml}

            <div class="summary-container">
                <div class="totals">
                    <div class="total-row">
                        <span>${i18n.t('editor.totalHT')}</span>
                        <span>${formatAmount(totals.totalHT, doc.currency)}</span>
                    </div>
                    ${totals.taxEnabled !== false ? `
                    <div class="total-row">
                        <span>${i18n.t('editor.totalTVA')} (${totals.taxRate}%)</span>
                        <span>${formatAmount(totals.totalTVA, doc.currency)}</span>
                    </div>
                    ` : ''}
                    <div class="total-row total-final">
                        <span>${totals.taxEnabled !== false ? i18n.t('editor.totalTTC') : i18n.t('editor.totalLabel')}</span>
                        <span>${formatAmount(totals.totalTTC, doc.currency)}</span>
                    </div>
                </div>
            </div>
            
            <div class="footer">
                ${settings.footerBase64 ? footerImageHtml : defaultFooterText}
                ${!settings.isPremium ? '<div style="font-size: 8px; color: #bbb; margin-top: 10px; font-style: italic;">Document généré par Fast Invoice</div>' : ''}
            </div>
        </div>
      </body>
    </html>
  `;
};

const getBase64 = async (uri: string) => {
    if (!uri) return null;
    try {
        // @ts-ignore
        const base64 = await FileSystem.readAsStringAsync(uri, { encoding: 'base64' });
        return `data:image/png;base64,${base64}`;
    } catch (e) {
        console.error('Error reading image', e);
        return null;
    }
};

export const printPdf = async (doc: Document, settings?: any) => {
    try {
        const logoBase64 = await getBase64(settings?.logo);
        const headerBase64 = await getBase64(settings?.headerImage);
        const footerBase64 = await getBase64(settings?.footerImage);

        const augmentedSettings = {
            ...settings,
            logoBase64,
            headerBase64,
            footerBase64
        };

        const html = generateHtml(doc, augmentedSettings);
        await Print.printAsync({ html });
    } catch (error) {
        console.error('Error printing PDF:', error);
    }
};

export const sharePdf = async (doc: Document, settings?: any) => {
    try {
        const logoBase64 = await getBase64(settings?.logo);
        const headerBase64 = await getBase64(settings?.headerImage);
        const footerBase64 = await getBase64(settings?.footerImage);

        const augmentedSettings = {
            ...settings,
            logoBase64,
            headerBase64,
            footerBase64
        };

        const html = generateHtml(doc, augmentedSettings);
        const { uri } = await Print.printToFileAsync({ html });

        const pdfName = `${doc.number.replace(/[^a-zA-Z0-9-]/g, '_')}.pdf`;
        // @ts-ignore
        const newUri = `${FileSystem.cacheDirectory || FileSystem.documentDirectory}${pdfName}`;

        // @ts-ignore
        await FileSystem.copyAsync({
            from: uri,
            to: newUri
        });

        await Sharing.shareAsync(newUri, {
            UTI: '.pdf',
            mimeType: 'application/pdf',
            dialogTitle: doc.number
        });
    } catch (error) {
        console.error('Error generating PDF:', error);
    }
};



export const downloadPdf = async (doc: Document, settings?: any) => {
    try {
        const logoBase64 = await getBase64(settings?.logo);
        const headerBase64 = await getBase64(settings?.headerImage);
        const footerBase64 = await getBase64(settings?.footerImage);

        const augmentedSettings = {
            ...settings,
            logoBase64,
            headerBase64,
            footerBase64
        };

        const html = generateHtml(doc, augmentedSettings);
        const { uri } = await Print.printToFileAsync({ html });

        const pdfName = `${doc.number.replace(/[^a-zA-Z0-9-]/g, '_')}.pdf`;

        if (Platform.OS === 'android') {
            // Try to get cached permission
            let directoryUri = await AsyncStorage.getItem(STORAGE_DIR_KEY);
            let savedSilently = false;

            if (directoryUri) {
                try {
                    const base64 = await FileSystem.readAsStringAsync(uri, { encoding: 'base64' });
                    const newUri = await FileSystem.StorageAccessFramework.createFileAsync(directoryUri, pdfName, 'application/pdf');
                    await FileSystem.writeAsStringAsync(newUri, base64, { encoding: 'base64' });
                    return { success: true, uri: newUri };
                } catch (e) {
                    // Permission likely expired or folder deleted, fall back to picker
                    console.warn('Cached SAF permission failed, asking user again.', e);
                    directoryUri = null;
                }
            }

            if (!directoryUri) {
                const permissions = await FileSystem.StorageAccessFramework.requestDirectoryPermissionsAsync();
                if (permissions.granted) {
                    const base64 = await FileSystem.readAsStringAsync(uri, { encoding: 'base64' });
                    const newUri = await FileSystem.StorageAccessFramework.createFileAsync(permissions.directoryUri, pdfName, 'application/pdf');
                    await FileSystem.writeAsStringAsync(newUri, base64, { encoding: 'base64' });

                    // Cache the URI for next time
                    await AsyncStorage.setItem(STORAGE_DIR_KEY, permissions.directoryUri);

                    return { success: true, uri: newUri };
                } else {
                    return { success: false, error: 'Permission denied' };
                }
            }
        } else {
            // iOS sharing flow
            await Sharing.shareAsync(uri, {
                UTI: '.pdf',
                mimeType: 'application/pdf',
                dialogTitle: doc.number
            });
            return { success: true, uri: 'shared' };
        }
    } catch (error) {
        console.error('Error downloading PDF:', error);
        return { success: false, error };
    }
};
