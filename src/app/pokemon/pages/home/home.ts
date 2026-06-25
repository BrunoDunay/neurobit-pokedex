import { Component } from '@angular/core';
import { NavbarComponent } from '../../../shared/navbar/navbar';
import { RouterOutlet } from '@angular/router';



@Component({
  selector: 'app-home',
  imports: [NavbarComponent, RouterOutlet],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class Home {}
