import { CommonModule, DatePipe } from '@angular/common';
import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-ipd-patient-invoce',
  standalone: true,
  imports: [CommonModule,DatePipe],
  templateUrl: './ipd-patient-invoce.component.html',
  styleUrl: './ipd-patient-invoce.component.scss',
})
export class IpdPatientInvoceComponent {
  @Input() bill!: any;

  today = new Date();

  print(): void {
    window.print();
  }
}
