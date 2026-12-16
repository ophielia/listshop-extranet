import {Component, OnDestroy, OnInit} from '@angular/core';
import {Subscription} from "rxjs";
import {GroupType} from "../../shared/services/tag-tree.object";
import TagType from "../../model/tag-type";
import {ITag} from "../../model/tag";
import {IAdminUser} from "../../model/admin-user";
import {NGXLogger} from "ngx-logger";
import {TagService} from "../../shared/services/tag.service";
import {Router} from "@angular/router";
import {TagTreeService} from "../../shared/services/tag-tree.service";
import {UserService} from "../../shared/services/user.service";
import DisplayType from "../../model/display-type";
import {TagSearchCriteria} from "../../model/tag-search-criteria";
import {TagTreeTag} from "../../model/tag-tree-tag";
import IncludeType from "../../model/include-type";
import TagStatusType from "../../model/tag-status-type";
import {IFoodCategory} from "../../model/food-category";
import {IFood} from "../../model/food";
import {TagSearchContext} from "../tag-search-context/tag-search-context";
import TagOperationType from "../../model/tag-operation-type";
import {ILayoutCategory} from "../../model/layout-category";

@Component({
    selector: 'app-tag-tool',
    templateUrl: './tag-tool.component.html',
    styleUrls: ['./tag-tool.component.scss']
})
export class TagToolComponent implements OnInit, OnDestroy {
    unsubscribe: Subscription[] = [];
    tagList: ITag[] = [];
    selectGroupType: GroupType = GroupType.GroupsOnly;

    groupType: GroupType = GroupType.All;
    tagTypes: TagType[] = [TagType.Ingredient]
    allTagTypes: TagType[];
    searchFragment: string;
    includeGroups: boolean = false;

    verifyConstant: string = TagStatusType.Checked;
    foodConstant: string = TagStatusType.Food;
    liquidConstant: string = TagStatusType.Liquid;
    categoryConstant: string = TagStatusType.Category;
    foodVerifiedConstant: string = TagStatusType.FoodVerified;

    usersWithTags: IAdminUser[] = [];
    selectedTags: TagTreeTag[] = [];
    selectTagCriteria: TagSearchCriteria;

    tagUserIdFilter: string;
    userIdForAssign: string;
    ingredient = TagType.Ingredient;
    tagtype = TagType.TagType;
    nonEdible = TagType.NonEdible;
    rating = TagType.Rating
    tagNameEntry: string;
    addAsGroup: boolean;
    userId: string = null;
    userName: string = null;
    expandAll: boolean = false;

    showAddToUser = false;
    loaded: boolean = false;
    assignTag: ITag;
    showChangeParent: boolean = false;
    showCreateTag: boolean;
    showChangeTagName: boolean;
    showUserFilter: boolean;
    showCategoryList: boolean;
    assignCategory: IFoodCategory;
    showLayoutCategoryList: boolean;
    assignLayoutCategory: ILayoutCategory;
    browseAllCategories: boolean;
    allCategoryList: IFoodCategory[];
    isFoodSearch: boolean;
    foodSuggestions: IFood[] = [];
    foodToAssign: IFood;


    constructor(private logger: NGXLogger,
                private tagService: TagService,
                private router: Router,
                private context: TagSearchContext,
                private tagTreeService: TagTreeService,
                private userService: UserService
    ) {
        this.allTagTypes = TagType.listAll();
        var extraNavigation = this.router.getCurrentNavigation().extras;
        if (extraNavigation.state && extraNavigation.state.userId && extraNavigation.state.userName) {
            this.userId = extraNavigation.state.userId;
            this.userName = extraNavigation.state.userName;
            this.showUserFilter = true;
        }
    }

    ngOnInit(): void {
        this.selectTagCriteria = new TagSearchCriteria();
        this.selectTagCriteria.group_include = 'ONLY';
        this.selectTagCriteria.tag_types = TagType.listAll();
        this.tagUserIdFilter = this.context.tagSearchCriteria.user_id;
        this.searchFragment = this.context.tagSearchCriteria.text_fragment;
        this.retrieveTagList();
        this.retrieveUserList();
        this.retrieveAllCategories();
    }

    ngOnDestroy() {
        this.unsubscribe.forEach(s => s.unsubscribe());
    }

    retrieveTagList() {
        console.log("tag search criteria - " + this.context.tagSearchCriteria);
        const promise = this.tagService.getTagListForCriteria(this.context.tagSearchCriteria);

        promise.then((data) => {
            this.logger.debug("tag data retrieved making list");
            this.tagList = data;
        }).catch((error) => {
            console.log("Promise rejected with " + JSON.stringify(error));
        });
    }

    private retrieveAllCategories() {
        const promise = this.tagService.getFoodCategories();
        promise.then((data) => {
            this.allCategoryList = data;
        }).catch((error) => {
            console.log("Promise rejected with " + JSON.stringify(error));
        });
    }

    selectTag(tagTreeTag: TagTreeTag) {
        this.selectedTags.push(tagTreeTag);
    }

    editTag(tagTreeTag: TagTreeTag) {
        let id = tagTreeTag.tag_id;
        this.router.navigate(['/manage/tags/edit', id]);
    }

    retrieveUserList() {
        this.groupType = GroupType.All;

        let $sub = this.userService.getAllUsersWithTags()
            .subscribe(data => {
                this.logger.debug("in subscribe in tag-select. data: " + data.length)
                this.usersWithTags = data;
            });
        this.unsubscribe.push($sub);
    }

    expandOrCollapseGrid(expand: boolean) {
        this.searchFragment = "";
        this.expandAll = expand;
    }

    searchTags() {
        this.context.tagSearchCriteria.text_fragment = this.searchFragment;
        this.retrieveTagList();
    }

    filterTagsForUser() {
        if (this.tagUserIdFilter == '-1') {
            this.context.tagSearchCriteria.user_id = null;
        }
        this.context.tagSearchCriteria.user_id = this.tagUserIdFilter;
        this.retrieveTagList();
    }

    assignSelectedToUser(userId: string) {
        if (this.selectedTags.length == 0) {
            this.showAddToUser = false;
            return;
        }
        let tagIds = this.selectedTags.map(t => t.tag_id);
        this.tagService.assignTagToUser(tagIds, userId).subscribe(r => {
            this.retrieveTagList();
            this.selectedTags = [];
            this.showAddToUser = false;
        });
    }

    assignSelectedToParent() {
        if (this.selectedTags.length == 0 ||
            !this.assignTag) {
            this.showChangeParent = false;
            return;
        }
        let tagIds = this.selectedTags.map(t => t.tag_id);
        this.tagService.assignTagsToParent(tagIds, this.assignTag.tag_id).subscribe(r => {
            this.tagTreeService.refreshGroups();
            this.retrieveTagList();
            this.selectedTags = [];
            this.showChangeParent = false;
            this.assignTag = null;
        });
    }

    markSelectedAsReviewed() {
        let tagIds = this.selectedTags.map(t => t.tag_id);
        this.tagService.updateTagStatus(tagIds, TagOperationType.MarkAsReviewed).subscribe(r => {
            this.retrieveTagList();
            this.selectedTags = [];
        });
    }

    markSelectedAsVerifiedNoTag() {
        let tagIds = this.selectedTags.map(t => t.tag_id);
        this.tagService.updateTagStatus(tagIds, TagOperationType.MarkAsNoFoodVerified).subscribe(r => {
            this.retrieveTagList();
            this.selectedTags = [];
        });
    }

    markSelectedAsLiquid() {
        let tagIds = this.selectedTags.map(t => t.tag_id);
        this.tagService.markSelectedAsLiquidOrSolid(tagIds, true).subscribe(r => {
            this.retrieveTagList();
            this.selectedTags = [];
        });
    }

    markSelectedAsSolid() {
        let tagIds = this.selectedTags.map(t => t.tag_id);
        this.tagService.markSelectedAsLiquidOrSolid(tagIds, false).subscribe(r => {
            this.retrieveTagList();
            this.selectedTags = [];
        });
    }

    changeTagType(type: TagType) {
        this.context.tagSearchCriteria.tag_types = [type];
        this.context.tagSearchCriteria.text_fragment = null;
        this.searchFragment = null;

        this.retrieveTagList();
    }

    createTag() {
        if (!this.tagNameEntry || this.tagNameEntry.trim().length == 0) {
            return;
        }
        let $sub = this.tagService.createTag(this.tagNameEntry, this.assignTag.tag_id,
            this.tagTypes[0], this.addAsGroup)
            .subscribe(data => {
                this.retrieveTagList();
                this.assignTag = null;
                this.tagNameEntry = "";
                this.showCreateTag = false;
            });
        this.unsubscribe.push($sub);
    }

    moveToBaseGroup() {
        if (this.selectedTags.length == 1) {
            let updatedTag = this.selectedTags[0];
            if (!updatedTag.is_group) {
                return;
            }
            let $sub = this.tagService.moveGroupToBase(updatedTag.tag_id)
                .subscribe(data => {
                    this.retrieveTagList();
                    this.tagTreeService.refreshGroups();
                    this.selectedTags = [];
                });
            this.unsubscribe.push($sub);
        }
    }

    changeTagName() {
        if (!this.tagNameEntry ||
            this.tagNameEntry.trim().length == 0 ||
            this.selectedTags.length != 1) {
            return;
        }
        let updatedTag = this.selectedTags[0];
        let $sub = this.tagService.changeTagName(this.tagNameEntry, updatedTag)
            .subscribe(data => {
                this.retrieveTagList();
                this.assignTag = null;
                this.selectedTags = [];
                this.tagNameEntry = "";
                this.showChangeTagName = false;
            });
        this.unsubscribe.push($sub);
    }

    createStandard() {
        let tagIds = this.selectedTags.map(t => t.tag_id);
        this.tagService.createStandardFromUserTags(tagIds).subscribe(r => {
            this.selectedTags = [];
            this.retrieveTagList();
        });
    }


    unSelectTag(tagid: string) {
        this.selectedTags = this.selectedTags.filter(t => t.tag_id != tagid);
    }

    toggleShowAssign() {
        this.showAddToUser = !this.showAddToUser;
    }

    toggleShowChangeParent() {
        this.showChangeParent = !this.showChangeParent;
        this.assignTag = null;
    }

    toggleShowChangeName() {
        this.showChangeTagName = !this.showChangeTagName;
        this.assignTag = null;
    }

    selectTagForAssign(tag: ITag) {
        this.assignTag = tag;
    }


    toggleShowCreateTag() {
        this.showCreateTag = !this.showCreateTag;
    }


    isListDisplay() {
        return this.context.displayType == DisplayType.List;
    }

    isGridDisplay() {
        return this.context.displayType == DisplayType.Grid;
    }

    setListDisplayStyle() {
        this.context.displayType = DisplayType.List;
        this.context.tagSearchCriteria.group_include = this.includeGroups ? 'IGNORE' : 'EXCLUDE';
        this.retrieveTagList();
    }

    setGridDisplayStyle() {
        this.context.displayType = DisplayType.Grid;
        this.context.tagSearchCriteria.group_include = 'EXCLUDE';
        this.retrieveTagList();
    }

    toggleGroups() {
        this.includeGroups = !this.includeGroups;
        this.context.tagSearchCriteria.group_include = this.includeGroups ? 'IGNORE' : 'EXCLUDE';
        this.retrieveTagList();
    }

    isExcludeGroups() {
        return !this.includeGroups;
    }

    stateChange(statusType: string, includeType: IncludeType) {


        if (includeType == IncludeType.Ignore) {
            this.removeStatusFromInclude(statusType);
            this.removeStatusFromExclude(statusType);
        } else if (includeType == IncludeType.Exclude) {
            this.removeStatusFromInclude(statusType);
            this.addStatusToExclude(statusType);
        } else if (includeType == IncludeType.Include) {
            this.removeStatusFromExclude(statusType);
            this.addStatusToInclude(statusType);
        }
        console.log("status type: " + statusType + ", include: " + includeType);
        this.retrieveTagList();

    }

    startState(statusType: string): IncludeType {
        if (this.statusIsIncluded(statusType)) {
            return IncludeType.Include;
        } else if (this.statusIsExcluded(statusType)) {
            return IncludeType.Exclude;

        }
        return IncludeType.Ignore;

    }

    private statusIsExcluded(status: string): boolean {
        if (!this.context.tagSearchCriteria.excluded_statuses) {
            return false;
        }
        if (this.context.tagSearchCriteria.excluded_statuses.indexOf(status) >= 0) {
            return true;
        }
        return false;
    }

    private statusIsIncluded(status: string): boolean {
        if (!this.context.tagSearchCriteria.included_statuses) {
            return false;
        }
        if (this.context.tagSearchCriteria.included_statuses.indexOf(status) >= 0) {
            return true;
        }
        return false;
    }

    private addStatusToInclude(status: string) {
        let list = this.context.tagSearchCriteria.included_statuses;
        let resultList = this.addStatusToList(status, list);
        this.context.tagSearchCriteria.included_statuses = resultList;
    }

    private removeStatusFromExclude(status: string) {
        let list = this.context.tagSearchCriteria.excluded_statuses;
        let resultList = this.removeStatusFromList(status, list);
        this.context.tagSearchCriteria.excluded_statuses = resultList;
    }

    private addStatusToExclude(status: string) {
        let list = this.context.tagSearchCriteria.excluded_statuses;
        let resultList = this.addStatusToList(status, list);
        this.context.tagSearchCriteria.excluded_statuses = resultList;
    }

    private removeStatusFromInclude(status: string) {
        let list = this.context.tagSearchCriteria.included_statuses;
        let resultList = this.removeStatusFromList(status, list);
        this.context.tagSearchCriteria.included_statuses = resultList;
    }

    private addStatusToList(status: string, list: string[]) {
        if (!list) {
            return [status];
        }
        if (list.indexOf(status) < 0) {
            list.push(status);
        }

        return list;
    }

    private removeStatusFromList(status: string, list: string[]) {
        if (!list) {
            return [];
        }
        if (list.indexOf(status) >= 0) {
            list = list.filter((st) => st != status);
        }

        return list;
    }

    toggleBrowseCategories() {
        this.browseAllCategories = !this.browseAllCategories;
    }

    assignSelectedToCategory() {
        if (!this.selectedTags || this.selectedTags.length == 0) {
            this.showCategoryList = false;
            return;
        }
        let category_id = this.assignCategory.food_category_id;
        let tagIds = this.selectedTags.map(t => t.tag_id);
        this.tagService.applyCatagoryMapping(tagIds, category_id).subscribe(r => {
            this.retrieveTagList();
            this.assignCategory = null;
        });
        this.showCategoryList = false;
        this.selectedTags = [];
    }

    selectCategoryForAssign(result: IFoodCategory) {
        this.assignCategory = result;
        this.browseAllCategories = false;
    }

    toggleShowCategory() {
        this.showCategoryList = !this.showCategoryList;
    }

    assignSelectedToLayoutCategory() {
        if (!this.selectedTags || this.selectedTags.length == 0) {
            this.showLayoutCategoryList = false;
            return;
        }
        let category_id = this.assignLayoutCategory.category_id;
        let tagIds = this.selectedTags.map(t => t.tag_id);
        this.tagService.assignDefaultLayoutCategoryToTags(tagIds, category_id).subscribe(r => {
            this.retrieveTagList();
            this.assignLayoutCategory = null;
        });
        this.showLayoutCategoryList = false;
        this.selectedTags = [];
    }

    selectLayoutCategoryForAssign(result: ILayoutCategory) {
        this.assignLayoutCategory = result;
    }

    toggleShowLayoutCategory() {
        this.showLayoutCategoryList = !this.showLayoutCategoryList;
    }

    showFoodSearch(show: boolean) {
        if (this.selectedTags.length == 0) {
            return;
        }
        this.isFoodSearch = show;
    }

    doFoodSearch(searchTerm: string) {
        if (!searchTerm || searchTerm.trim().length == 0) {
            return;
        }
        let promise = this.tagService.getFoodSuggestionsForTerm(searchTerm);
        promise.then(data => {
            this.foodSuggestions = data;
        });
        console.log("ready to search " + searchTerm);
    }

    cancelAssignFood() {
        this.isFoodSearch = false;
    }

    selectFoodAssignment(food: IFood) {
        this.foodToAssign = food;
    }

    clearFood() {
        this.foodToAssign = null;
    }

    doAssignFoodToSelectedTags() {
        if (!this.selectedTags || this.selectedTags.length == 0) {
            return;
        }
        let tagIds = this.selectedTags.map(t => t.tag_id);
        this.tagService.assignFoodToTags(tagIds, this.foodToAssign.food_id).subscribe(r => {
            this.retrieveTagList();
            this.foodToAssign = null;
            this.selectedTags = [];
            this.isFoodSearch = false;
        });
        this.showCategoryList = false;
        this.selectedTags = [];
    }

    getUserId() {
        return this.context.tagSearchCriteria.user_id
    }
}
