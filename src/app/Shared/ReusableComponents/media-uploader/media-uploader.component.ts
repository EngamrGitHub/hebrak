import { CommonModule } from '@angular/common';
import { Component, forwardRef, Input } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR,ReactiveFormsModule} from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';

interface MediaItem {
  file?: File;
  localUrl: string;
  type: string;
  name: string;
  size: number;
  
}

@Component({
  selector: 'media-uploader',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, TranslatePipe],
  templateUrl: './media-uploader.component.html',
  styleUrls: ['./media-uploader.component.css'],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => MediaUploaderComponent),
      multi: true
    }
  ]
})
export class MediaUploaderComponent implements ControlValueAccessor {

  @Input() maxFiles: number = 5;
  @Input() accept: string = 'image/*,video/*';

  media: MediaItem[] = [];
  isDisabled = false;

  // CHANGED:
  // supports both single-file and multi-file mode
  private onChange: (value: File | File[] | null) => void = () => {};
  private onTouched: () => void = () => {};

  // Open file dialog
  triggerFileInput(input: HTMLInputElement): void {
    if (this.isDisabled) return;

    input.click();
    this.onTouched();
  }

  // Handle file selection
  onFileSelected(event: Event): void {
    if (this.isDisabled) return;

    const input = event.target as HTMLInputElement;
    if (!input.files) return;

    const files = Array.from(input.files);

    // CHANGED:
    // if single-file mode, replace old file
    if (this.maxFiles === 1) {
      this.clear();
    }

    for (const file of files) {

      if (this.media.length >= this.maxFiles) break;

      const exists = this.media.some(
        x => x.name === file.name && x.size === file.size
      );

      if (exists) continue;

      this.media.push({
        file,
        localUrl: URL.createObjectURL(file),
        type: file.type,
        name: file.name,
        size: Math.round(file.size / 1024)
      });
    }

    this.emitChanges();
    input.value = '';
  }

  // Remove file
  removeFile(index: number): void {
    if (this.isDisabled) return;

    URL.revokeObjectURL(this.media[index].localUrl);
    this.media.splice(index, 1);

    this.emitChanges();
  }

  // CHANGED:
  // supports File | File[] | null
  writeValue(value: File | File[] | null): void {
    this.clear();

    if (!value) return;

    const files = Array.isArray(value) ? value : [value];

    files.forEach(file => {
      this.media.push({
        file,
        localUrl: URL.createObjectURL(file),
        type: file.type,
        name: file.name,
        size: Math.round(file.size / 1024)
      });
    });
  }

  // CHANGED:
  // supports single or multiple files
  registerOnChange(fn: (value: File | File[] | null) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.isDisabled = isDisabled;
  }

  // CHANGED:
  // returns single File if maxFiles = 1
  // returns File[] if maxFiles > 1
  private emitChanges(): void {
    const files = this.media.map(x => x.file!).filter(Boolean);

    if (this.maxFiles === 1) {
      this.onChange(files[0] ?? null);
    } else {
      this.onChange(files);
    }

    this.onTouched();
  }

  // Cleanup
  private clear(): void {
    this.media.forEach(x => URL.revokeObjectURL(x.localUrl));
    this.media = [];
  }
}