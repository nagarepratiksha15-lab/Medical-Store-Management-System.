import { Component } from '@angular/core';
import { BackupService } from '../../core/services/backup.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-backup',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './backup.component.html',
  styleUrl: './backup.component.scss',
})
export class BackupComponent {
  lastBackup: string | null = localStorage.getItem('lastBackup');

  constructor(private backupService: BackupService) {}

  async createBackup() {
    const data = await this.backupService.exportAll();

    const blob = new Blob(
      [JSON.stringify(data, null, 2)],
      { type: 'application/json' }
    );

    const fileName = `medical-backup-${new Date().toISOString().slice(0,10)}.json`;

    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = fileName;
    a.click();

    localStorage.setItem('lastBackup', new Date().toISOString());
    this.lastBackup = new Date().toISOString();
  }

  async restoreBackup(event: any) {
    const file = event.target.files[0];
    if (!file) return;

    if (!confirm('⚠ This will overwrite all data. Continue?')) return;

    const text = await file.text();
    const json = JSON.parse(text);

    await this.backupService.restoreAll(json);

    alert('Backup restored successfully!');
    location.reload();
  }
}
