import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { SaleInterface } from '../../../core/db/db';

@Component({
  selector: 'app-invoice-print',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './invoice-print.component.html',
  styleUrl: './invoice-print.component.scss',
})
export class InvoicePrintComponent {
  @Input() bill!: SaleInterface;

  print() {
    window.print();
  }
}
