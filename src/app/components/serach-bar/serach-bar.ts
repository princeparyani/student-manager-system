import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, WritableSignal , Output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';


@Component({
  selector: 'app-serach-bar',
  imports: [

    CommonModule,
    FormsModule,
    MatButtonModule,
    MatIconModule,
    MatInputModule,
    MatSelectModule
  ],
  templateUrl: './serach-bar.html',
  styleUrl: './serach-bar.css',
})
export class SerachBar {

  searchTerm : WritableSignal<string> = signal('');


  // parent to child communication

  @Input() placeHolder : string = ''

  @Input() showFilter : boolean = true;
  @Input() prince : string = '';

  @Input() filterOption : string[] = ['name' , 'email' , 'course'];


  // child to parent communication

  @Output() search = new  EventEmitter<string>();

  @Output() filterChange = new EventEmitter<string>();

  @Output() clearSearch = new EventEmitter<void>();


  selectedFilter : string = 'name';


  // signal based search 


   onSearchInput(event: any) {
    const value = event.target.value;
    this.searchTerm.set(value);  
    this.search.emit(value);      
  }

  onFilterChange() {
    this.filterChange.emit(this.selectedFilter);
  }

  clear() {
    this.searchTerm.set('');
    this.search.emit('');
    this.clearSearch.emit();
  }


  get currentSearchTerm() {
    return this.searchTerm;
  }

}
