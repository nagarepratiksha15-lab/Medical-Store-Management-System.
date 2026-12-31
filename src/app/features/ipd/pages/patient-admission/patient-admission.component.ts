import { Component } from '@angular/core';
import { IpdPatientService } from '../../services/ipd-patient.service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IPDPatient } from '../../../../core/db/db';

@Component({
  selector: 'app-patient-admission',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './patient-admission.component.html',
  styleUrl: './patient-admission.component.scss',
})
export class PatientAdmissionComponent {
  saving = false;
  successMsg = '';
  errorMsg = '';

  viewMode: 'list' | 'form' = 'list';

  model = {
    name: '',
    mobile: '',
    regNo: '',
    ward: '',
    bedNo: '',
    doctor: '',
    admitDate: '',
    status: '',
  };

  patients: IPDPatient[] = [];
  filtered: IPDPatient[] = [];

  searchText = '';
  currentPage = 1;
  pageSize = 10;
  pageSizes = [5, 10, 20];

  constructor(private service: IpdPatientService) {}

  async ngOnInit() {
    await this.loadPatients();
  }

   async loadPatients() {
    this.patients = await this.service.getActive();
    this.applyFilter();
  }

 showForm() {
    this.reset();
    this.viewMode = 'form';
  }

  backToList() {
    this.viewMode = 'list';
  }

  async save() {
    try {
      this.errorMsg = '';
      this.successMsg = '';
      this.saving = true;

      if (!this.model.name || !this.model.mobile) {
        this.errorMsg = 'Name and Mobile are required';
        this.saving = false;
        return;
      }

      await this.service.add({
        ...this.model,
        admitDate: new Date().toISOString(),
        status: 'ADMITTED'
      });

      this.successMsg = 'Patient admitted successfully';
      this.saving = false;

      await this.loadPatients();
      this.viewMode = 'list';
    } catch (e:any) {
      this.errorMsg = e.message;
      this.saving = false;
    }
  }

  reset() {
    this.model = {
      name: '',
      mobile: '',
      regNo: '',
      ward: '',
      bedNo: '',
      doctor: '',
      admitDate: '',
      status: 'ADMITTED'
    };
    this.errorMsg = '';
    this.successMsg = '';
  }
 
  applyFilter() {
    let data = [...this.patients];

    if (this.searchText) {
      const k = this.searchText.toLowerCase();
      data = data.filter(p =>
        p.name.toLowerCase().includes(k) ||
        p.mobile.includes(k) ||
        (p.regNo || '').toLowerCase().includes(k) ||
        (p.doctor || '').toLowerCase().includes(k)
      );
    }

    this.filtered = data;
    this.currentPage = 1;
  }

  get pagedPatients() {
    const start = (this.currentPage - 1) * this.pageSize;
    return this.filtered.slice(start, start + this.pageSize);
  }

  onPageChange(p: number) {
    this.currentPage = p;
  }

  onPageSizeChange(size: number) {
    this.pageSize = size;
    this.currentPage = 1;
  }
}
