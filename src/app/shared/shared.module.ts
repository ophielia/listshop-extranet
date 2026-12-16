import {NgModule} from '@angular/core';
import {CommonModule} from '@angular/common';
import {RouterModule} from '@angular/router';
import {NgxPageScrollModule} from 'ngx-page-scroll';
import {NgbModule} from '@ng-bootstrap/ng-bootstrap';

import {HeaderComponent} from './header/header.component';
import {FooterComponent} from './footer/footer.component';
// Services
import {LandingFixService} from '../shared/services/landing-fix.service';
import {LoaderComponent} from './loader/loader.component';
import {AuthenticationService} from './services/authentication.service';
import {ListService} from './services/list.service';
import {AutoCompleteModule} from 'primeng/autocomplete';
import {FormsModule} from '@angular/forms';
import {TagService} from './services/tag.service';
import {UserHeaderComponent} from './components/user-header/user-header.component';
import {AlertComponent} from './alert/alert.component';
import {UserService} from './services/user.service';
import {TagSelectComponent} from './components/tag-select/tag-select.component';
import {TagsAsGridComponentComponent} from './components/tags-as-grid-component/tags-as-grid-component.component';
import {TagsAsListComponentComponent} from './components/tags-as-list-component/tags-as-list-component.component';
import {SingleTagNodeComponent} from './components/single-tag-node/single-tag-node.component';
import {SingleTreeNodeComponent} from './components/single-tree-node/single-tree-node.component';
import {LayoutService} from './services/layout.service';

@NgModule({
    exports: [
        CommonModule,
        HeaderComponent,
        FooterComponent,
        LoaderComponent,
        UserHeaderComponent,
        TagSelectComponent,
        AlertComponent,
        TagsAsGridComponentComponent,
        TagsAsListComponentComponent,
        SingleTagNodeComponent,
        SingleTreeNodeComponent,
    ],
    imports: [
        CommonModule,
        RouterModule,
        NgxPageScrollModule,
        NgbModule,
        AutoCompleteModule,
        FormsModule
    ],
    declarations: [
        HeaderComponent,
        FooterComponent,
        LoaderComponent,
        AlertComponent,
        UserHeaderComponent,
        TagSelectComponent,
        TagsAsGridComponentComponent,
        TagsAsListComponentComponent,
        SingleTagNodeComponent,
        SingleTreeNodeComponent,
    ],
    providers: [
        LandingFixService,
        AuthenticationService,
        ListService,
        TagService,
        UserService,
        LayoutService

    ]
})
export class SharedModule {
}
