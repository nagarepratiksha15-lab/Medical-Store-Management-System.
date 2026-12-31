import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-masters',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    RouterOutlet
  ],
  templateUrl: './masters.component.html',
  styleUrl: './masters.component.css'
})
export class MastersComponent {

  masters = [
    {
      title: 'Categories',
      description: 'Manage medicine categories and types.',
      route: '/app/masters/categories',
      icon: '📂'
    },
    {
      title: 'Companies',
      description: 'Manage pharmaceutical companies.',
      route: '/app/masters/companies',
      icon: '🏢'
    },
    {
      title: 'Suppliers',
      description: 'Manage supplier details and information.',
      route: '/app/masters/suppliers',
      icon: '🚚'
    },
    {
      title: 'Units',
      description: 'Manage medicine units like tablet, strip and bottle.',
      route: '/app/masters/units',
      icon: '💊'
    }
  ];

}
