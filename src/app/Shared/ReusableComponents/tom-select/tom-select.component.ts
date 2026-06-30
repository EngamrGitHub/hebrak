




import {AfterViewInit, Component, ElementRef, forwardRef, Input, NgZone, OnChanges, OnDestroy, SimpleChanges, ViewChild, ViewEncapsulation} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import TomSelect from 'tom-select';
import { BidiModule, Direction } from "@angular/cdk/bidi";

@Component({
  selector: 'app-tom-select',
  imports: [BidiModule],
  templateUrl: './tom-select.component.html',
  styleUrl: './tom-select.component.css',
  encapsulation: ViewEncapsulation.None, // Tom Select's dropdown DOM is created outside Angular's
                                         // template compiler, so emulated (scoped) styles never
                                         // reach it. Disabling encapsulation here lets the CSS in
                                         // tom-select.component.css actually apply to it.
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => TomSelectComponent),
      multi: true
    }
  ]
})
export class TomSelectComponent
  implements AfterViewInit, OnChanges, OnDestroy, ControlValueAccessor {

  @Input() options: { value: string; text: string }[] = [];
  @Input() plugins: string[] = [];

  @ViewChild('selectElement', { static: true }) selectElement!: ElementRef<HTMLSelectElement>;

  private tomSelect!: TomSelect;

  private currentValue: string = '';

  private isDisabled = false;

   textDir: Direction = 'ltr'
  // Tracks the last options content we actually rendered, so we can skip
  // destructive rebuilds when Angular passes a new array reference with
  // the same content (e.g. inline array/object literals or non-pure pipes
  // in the parent template re-evaluating on every change-detection cycle).
  private previousOptionsKey = '';

  private onChange: (value: number | null) => void = () => {};
  private onTouched: () => void = () => {};

  constructor(private ngZone: NgZone) {}

  ngAfterViewInit(): void {

    // Keep Tom Select's internal listeners (mouseenter, mousemove, mousedown,
    // click, etc.) out of Angular's zone. Without this, every mouse movement
    // over an open dropdown triggers Angular change detection, which can
    // cascade into ngOnChanges firing mid-interaction and rebuilding the
    // dropdown out from under the cursor — causing exactly the "hover stuck
    // on first item" / "click doesn't select" symptoms.
    this.textDir =document.documentElement.dir=='ltr'?'ltr':'rtl' ;
    this.ngZone.runOutsideAngular(() => {


      this.tomSelect = new TomSelect(this.selectElement.nativeElement, {
        plugins: this.plugins,
        
        
        onChange: (value: string) => {

          this.currentValue = value;
          // Re-enter Angular's zone only for the part that actually needs
          // to update component/forms state and trigger change detection.
          this.ngZone.run(() => {
            this.onChange(value ? Number(value) : null);
            this.onTouched();
          });
        }
      });

      this.reloadOptions();

      if (this.isDisabled) {
        this.tomSelect.disable();
      }
    });
  }

  ngOnChanges(changes: SimpleChanges): void {

    if (!this.tomSelect)
      return;

    if (changes['options']) {
      this.reloadOptions();
    }
  }

  private reloadOptions(): void {

    const optionsKey = JSON.stringify(this.options);

    // Content hasn't actually changed (only the array reference has) —
    // skip the destructive clear/rebuild entirely.
    if (optionsKey === this.previousOptionsKey) {
      return;
    }

    this.previousOptionsKey = optionsKey;

    this.tomSelect.clear();

    this.tomSelect.clearOptions();

    this.tomSelect.addOptions(this.options);

    this.tomSelect.refreshOptions(false);

    if (this.currentValue) {
      this.tomSelect.setValue(this.currentValue, true);
    }
  }

  writeValue(value: number | null): void {

    this.currentValue = value == null
        ? ''
        : value.toString();

    if (this.tomSelect) {
      this.tomSelect.setValue(this.currentValue, true);
    }
  }

  registerOnChange(fn: any): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: any): void {
    this.onTouched = fn;
  }

  setDisabledState(disabled: boolean): void {

    this.isDisabled = disabled;

    if (!this.tomSelect)
      return;

    if (disabled)
      this.tomSelect.disable();
    else
      this.tomSelect.enable();
  }

  ngOnDestroy(): void {

    if (this.tomSelect) {
      this.tomSelect.destroy();
    }
  }
}