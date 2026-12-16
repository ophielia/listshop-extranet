import {Component, EventEmitter, Input, OnInit, Output} from '@angular/core';
import {NGXLogger} from "ngx-logger";
import {LayoutService} from "../../shared/services/layout.service";
import {ILayoutCategory} from "../../model/layout-category";

@Component({
  selector: 'app-layout-category-select',
  templateUrl: './layout-category-select.component.html',
  styleUrls: ['./layout-category-select.component.scss']
})
export class LayoutCategorySelectComponent implements OnInit {
  @Output() categorySelected: EventEmitter<ILayoutCategory> = new EventEmitter<ILayoutCategory>();
  @Output() cancel: EventEmitter<boolean> = new EventEmitter<boolean>();

  @Input() showCancelButton: boolean = false;
  @Input() placeholderText: string;

  categoryList: ILayoutCategory[];
  autoSelectedCategory: any;
  filteredCategories: ILayoutCategory[];
  loaded: boolean = false;

  constructor(private logger: NGXLogger,
              private layoutService: LayoutService) {
  }

  ngOnInit() {
    this.autoSelectedCategory = null;

    this.layoutService.getDefaultCategories()
      .then((data) => {
        this.logger.debug("layout category data retrieved");
        this.categoryList = data;
        this.loaded = true;
      }).catch((error) => {
        console.log("Promise rejected with " + JSON.stringify(error));
      });
  }

  filterCategories(event) {
    this.logger.debug('query:' + event.query);
    if (event.query && this.loaded) {
      if (this.categoryList) {
        let filterBy = event.query.toLocaleLowerCase();
        this.filteredCategories = this.categoryList.filter((category: ILayoutCategory) =>
          category.name.toLocaleLowerCase().indexOf(filterBy) !== -1);
      }
    } else {
      this.filteredCategories = null;
    }
  }

  onSelect(event) {
    this.autoSelectedCategory = null;
    this.filteredCategories = null;
    this.categorySelected.emit(event);

  }

  cancelAction() {
    this.cancel.emit(true);
  }

  checkSearchEnter(el) {
    if (this.filteredCategories && this.filteredCategories.length == 1) {
      this.onSelect(this.filteredCategories[0]);
      if (el) {
        el.panelVisible = false;
      }
    }
  }
}
