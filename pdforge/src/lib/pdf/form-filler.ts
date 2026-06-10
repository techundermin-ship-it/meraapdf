import { PDFDocument, rgb, StandardFonts } from 'pdf-lib';
import { loadPdf, savePdf } from './engine';

export interface FormFieldInfo {
  name: string;
  type: 'text' | 'checkbox' | 'radio' | 'dropdown' | 'button';
  value: string;
  defaultValue?: string;
  options?: string[];
  pageIndex: number;
  rect: { x: number; y: number; width: number; height: number };
  readOnly: boolean;
}

export async function getFormFields(file: File): Promise<FormFieldInfo[]> {
  const doc = await loadPdf(file);
  const form = doc.getForm();
  const fields: FormFieldInfo[] = [];
  const pages = doc.getPages();

  try {
    const pdfFields = form.getFields();

    for (const field of pdfFields) {
      const name = field.getName();
      let type: FormFieldInfo['type'] = 'text';
      let value = '';
      let options: string[] | undefined;
      let rect = { x: 0, y: 0, width: 0, height: 0 };

      try {
        if (field.constructor.name === 'PDFTextField') {
          type = 'text';
          value = (field as any).getText() || '';
        } else if (field.constructor.name === 'PDFCheckBox') {
          type = 'checkbox';
          value = (field as any).isChecked() ? 'checked' : 'unchecked';
        } else if (field.constructor.name === 'PDFRadioGroup') {
          type = 'radio';
          value = (field as any).getSelected() || '';
          options = (field as any).getOptions();
        } else if (field.constructor.name === 'PDFDropdown') {
          type = 'dropdown';
          value = (field as any).getSelected()?.[0] || '';
          options = (field as any).getOptions();
        }

        const widgets = (field as any).acroField.getWidgets();
        if (widgets.length > 0) {
          const widget = widgets[0];
          const rectArr = widget.getRectangle();
          rect = { x: rectArr.x, y: rectArr.y, width: rectArr.width, height: rectArr.height };
        }
      } catch {
        // Skip fields that error on access
      }

      let pageIndex = 0;
      try {
        const widgets = (field as any).acroField.getWidgets();
        if (widgets.length > 0) {
          const pageRef = widgets[0].P?.();
          if (pageRef) {
            for (let i = 0; i < pages.length; i++) {
              const page = pages[i];
              if ((page as any).node?.toString() === pageRef?.toString()) {
                pageIndex = i;
                break;
              }
            }
          }
        }
      } catch {
        // Default to first page
      }

      fields.push({ name, type, value, options, pageIndex, rect, readOnly: false });
    }
  } catch {
    // PDF has no form
  }

  return fields;
}

export async function fillFormFields(file: File, fieldValues: Record<string, string>, onProgress?: (current: number, total: number) => void): Promise<Uint8Array> {
  const doc = await loadPdf(file);
  const form = doc.getForm();

  const entries = Object.entries(fieldValues);
  const total = entries.length;

  for (let i = 0; i < entries.length; i++) {
    const [name, value] = entries[i];
    try {
      const field = (form as any).getFieldMaybe ? (form as any).getFieldMaybe(name) : (form as any).getField(name);
      if (!field) continue;

      if (field.constructor.name === 'PDFTextField') {
        (field as any).setText(value);
      } else if (field.constructor.name === 'PDFCheckBox') {
        if (value === 'checked') (field as any).check(); else (field as any).uncheck();
      } else if (field.constructor.name === 'PDFRadioGroup') {
        (field as any).select(value);
      } else if (field.constructor.name === 'PDFDropdown') {
        (field as any).select(value);
      }
    } catch {
      // Skip fields that error
    }
    onProgress?.(i + 1, total);
  }

  try { form.updateFieldAppearances(); } catch {}
  return savePdf(doc);
}

export async function flattenFormFields(file: File, onProgress?: (current: number, total: number) => void): Promise<Uint8Array> {
  const srcDoc = await loadPdf(file);
  const newDoc = await PDFDocument.create();
  const indices = srcDoc.getPageIndices();
  const pages = await newDoc.copyPages(srcDoc, indices);

  for (let i = 0; i < pages.length; i++) {
    newDoc.addPage(pages[i]);
    onProgress?.(i + 1, pages.length);
  }

  newDoc.setTitle(srcDoc.getTitle() || '');
  newDoc.setAuthor(srcDoc.getAuthor() || '');
  newDoc.setProducer('PDForge Form Flatten');
  newDoc.setCreator('PDForge');

  return savePdf(newDoc);
}
