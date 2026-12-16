import {Injectable} from "@angular/core";
import {catchError, map} from "rxjs/operators";
import {NGXLogger} from "ngx-logger";
import {HttpClient, HttpResponse} from "@angular/common/http";
import {Observable, throwError} from "rxjs";
import {environment} from "../../../environments/environment";
import {ITag, Tag} from "../../model/tag";
import MappingUtils from "../../model/mapping-utils";
import {ITagOperationPut} from "../../model/tag-operation-put";
import TagOperationType from "../../model/tag-operation-type";
import TagType from "../../model/tag-type";
import {TagSearchCriteria} from "../../model/tag-search-criteria";
import {TagTreeTag} from "../../model/tag-tree-tag";
import {ITagFullInfo} from "../../model/tag-fullinfo";
import {ICategoryMapping} from "../../model/category-mapping";
import {IFoodCategory} from "../../model/food-category";
import {IFood} from "../../model/food";
import {ListGenerateProperties} from "../../model/listgenerateproperties";
import {PostTagAssign} from "../../model/posttagassign";
import {IUnitList} from "../../model/unit";
import {FoodFactor} from "../../model/food-factor";


@Injectable()
export class TagService {

    private adminTagUrl;
    private adminFoodUrl;
    private standardTagUrl;

    constructor(
        private httpClient: HttpClient,
        private logger: NGXLogger
    ) {
        this.adminTagUrl = environment.apiUrl + "admin/tag";
        this.adminFoodUrl = environment.apiUrl + "admin/food";
        this.standardTagUrl = environment.apiUrl + "v2/tag";
    }

    getById(tag_id: string): Promise<ITag> {
        let url = this.adminTagUrl + "/" + tag_id;
        return this.httpClient
            .get(url)
            .pipe(map((response: HttpResponse<any>) => {
                    return TagService.mapTagClient(response);
                }),
                catchError(TagService.handleError))
            .toPromise();
    }

    getFullTagInfo(tagId: string) {
        let url = this.adminTagUrl + "/" + tagId + "/fullinfo";
        return this.httpClient
            .get(url)
            .pipe(map((response: HttpResponse<any>) => {
                    return TagService.mapTagFullInfoClient(response);
                }),
                catchError(TagService.handleError))
            .toPromise();
    }

    getTagListForCriteria(searchCriteria: TagSearchCriteria): Promise<ITag[]> {
        this.logger.debug("Retrieving tags for tag tool");
        // replace "all" user criteria with null
        if (searchCriteria.user_id == "-1") {
            searchCriteria.user_id = null;
        }
        var url = `${this.adminTagUrl}/search`;

        return this.httpClient
            .post(`${url}`, JSON.stringify(searchCriteria))
            .pipe(map((response: HttpResponse<any>) => {
                    return TagService.mapTagsClient(response);
                }),
                catchError(TagService.handleError))
            .toPromise();
    }


    addTag(newTagName: string, tagType: string): Observable<HttpResponse<Object>> {
        var newTag: ITag = <ITag>({
            name: newTagName,
            tag_type: tagType
        });

        return this
            .httpClient
            .post(this.adminTagUrl,
                JSON.stringify(newTag), {observe: 'response'});

    }

    static mapTagsClient(object: Object): ITag[] {
        let embeddedObj = object["_embedded"];
        return embeddedObj["tagResourceList"].map(MappingUtils.toTag);
    }

    static mapCategoryMappingsClient(object: Object): ICategoryMapping[] {
        let embeddedObj = object["_embedded"];
        return embeddedObj["category_mapping_resource_list"].map(MappingUtils.toCategoryMapping);
    }

    static mapFoodCategoriesClient(object: Object): IFoodCategory[] {
        let embeddedObj = object["_embedded"];
        return embeddedObj["category_resource_list"].map(MappingUtils.toFoodCategory);
    }

    static mapFoodSuggestions(object: Object): IFood[] {
        let embeddedObj = object["_embedded"];
        return embeddedObj["food_resource_list"].map(MappingUtils.toFood);
    }

    static mapTagClient(object: Object): ITag {
        return MappingUtils.toTag(object);
    }

    static mapTagFullInfoClient(object: Object): ITagFullInfo {
        return MappingUtils.toTagFullInfo(object);
    }

    static handleError(error: any) {
        // log error
        // could be something more sophisticated
        let errorMsg = error.message || `Yikes! There was a problem with our hyperdrive device and we couldn't retrieve your data!`
        console.error(errorMsg);

        // throw an application level error
        return throwError(error);
    }


    updateTagStatus(tagIds: string[], operationType: TagOperationType) {
        var tagOperationPut: ITagOperationPut = <ITagOperationPut>({
            tag_ids: tagIds,
            tag_operation_type: operationType
        });

        return this
            .httpClient
            .put(this.adminTagUrl,
                JSON.stringify(tagOperationPut), {observe: 'response'});
    }

    markSelectedAsLiquidOrSolid(tagIds: string[], isLiquid: boolean) {
        var tagOperationPut: ITagOperationPut = <ITagOperationPut>({
            tag_ids: tagIds,
            tag_operation_type: TagOperationType.SetLiquid,
            is_liquid: isLiquid
        });

        return this
            .httpClient
            .put(this.adminTagUrl,
                JSON.stringify(tagOperationPut), {observe: 'response'});
    }

    assignTagToUser(tagIds: string[], userId: string) {
        var tagOperationPut: ITagOperationPut = <ITagOperationPut>({
            tag_ids: tagIds,
            user_id: userId,
            tag_operation_type: TagOperationType.AssignToUser
        });
        return this
            .httpClient
            .put(this.adminTagUrl,
                JSON.stringify(tagOperationPut), {observe: 'response'});

    }

    createStandardFromUserTags(tagIds: string[]) {
        var tagOperationPut: ITagOperationPut = <ITagOperationPut>({
            tag_ids: tagIds,
            tag_operation_type: TagOperationType.CopyToStandard
        });
        return this
            .httpClient
            .put(this.adminTagUrl,
                JSON.stringify(tagOperationPut), {observe: 'response'});


    }

    assignTagsToParent(tagIds: string[], parentId: string) {
        var posttagids = new PostTagAssign();
        posttagids.tag_ids  = tagIds;

        let tagIdString = tagIds.join(",");
        let url = `${this.adminTagUrl}/${parentId}/children?tagIds=${tagIdString}`
        return this
            .httpClient
            .post(url, JSON.stringify(posttagids), {observe: 'response'});

    }

    createTag(name: string, parentId: string, tagType: TagType, addAsGroup: boolean) {
        var newTag: ITag = <ITag>({
            name: name,
            tag_type: tagType,
            is_group: addAsGroup
        });
        let forUserFilter = "?asStandard=true";
        let url = `${this.standardTagUrl}/${parentId}/child${forUserFilter}`;
        return this
            .httpClient
            .post(url,
                JSON.stringify(newTag), {observe: 'response'});
    }

    changeTagName(newName: string, tag: TagTreeTag) {
        var newTag: Tag = <Tag>({
            name: newName,
            is_group: tag.is_group,
            tag_type: tag.tag_type
        });
        let url = `${this.adminTagUrl}/${tag.tag_id}`;
        return this
            .httpClient
            .put(url,
                JSON.stringify(newTag), {observe: 'response'});
    }

    moveGroupToBase(tag_id: string) {
        let url = `${this.adminTagUrl}/base/${tag_id}`;
        return this
            .httpClient
            .put(url, {observe: 'response'});
    }


    getFoodCategoryMappings(): Promise<ICategoryMapping[]> {
        var url = `${this.adminFoodUrl}/category/mappings`;
        return this.httpClient
            .get(`${url}`)
            .pipe(map((response: HttpResponse<any>) => {
                    return TagService.mapCategoryMappingsClient(response);
                }),
                catchError(TagService.handleError))
            .toPromise();
    }

    getFoodCategories() {
        var url = `${this.adminFoodUrl}/category`;
        return this.httpClient
            .get(`${url}`)
            .pipe(map((response: HttpResponse<any>) => {
                    return TagService.mapFoodCategoriesClient(response);
                }),
                catchError(TagService.handleError))
            .toPromise();

    }

    getAllUnits() {
        var url = `${this.adminFoodUrl}/units`;
        return this.httpClient
            .get<IUnitList>(`${url}`);

    }

    applyCatagoryMapping(tagIds: string[], foodCategoryId: string) {
        var tagOperationPut: ITagOperationPut = <ITagOperationPut>({
            tag_ids: tagIds,
            tag_operation_type: TagOperationType.AssignFoodCategory,
            assign_id: foodCategoryId
        });

        return this
            .httpClient
            .put(this.adminTagUrl,
                JSON.stringify(tagOperationPut), {observe: 'response'});

    }


    getFoodSuggestionsForTag(tag: ITagFullInfo, searchTerm: string) {
        var searchParam = "";
        if (tag.name != searchTerm) {
            searchParam = `?searchTerm=${encodeURIComponent(searchTerm)}`;
        }
        var url = `${this.adminTagUrl}/${tag.tag_id}/food/suggestions${searchParam}`;
        return this.httpClient
            .get(`${url}`)
            .pipe(map((response: HttpResponse<any>) => {
                    return TagService.mapFoodSuggestions(response);
                }),
                catchError(TagService.handleError))
            .toPromise();
    }

    getFoodSuggestionsForTerm(searchTerm: string) {
        var searchParam = `?searchTerm=${encodeURIComponent(searchTerm)}`;
        var url = `${this.adminFoodUrl}/suggestions${searchParam}`;
        return this.httpClient
            .get(`${url}`)
            .pipe(map((response: HttpResponse<any>) => {
                    return TagService.mapFoodSuggestions(response);
                }),
                catchError(TagService.handleError))
            .toPromise();
    }

    assignFoodToTag(food: IFood, tagId: string) {
        var url = `${this.adminTagUrl}/${tagId}/food/${food.food_id}`;
        return this.httpClient
            .post(`${url}`, null)
            .toPromise();
    }

    assignFoodToTags(tagIds: string[], foodId: string) {
        var tagOperationPut: ITagOperationPut = <ITagOperationPut>({
            tag_ids: tagIds,
            tag_operation_type: TagOperationType.AssignFood,
            assign_id: foodId
        });

        return this
            .httpClient
            .put(this.adminTagUrl,
                JSON.stringify(tagOperationPut), {observe: 'response'});

    }

    assignDefaultLayoutCategoryToTags(tagIds: string[], layoutCategoryId: string) {
        var tagOperationPut: ITagOperationPut = <ITagOperationPut>({
            tag_ids: tagIds,
            tag_operation_type: TagOperationType.AssignLayoutCategory,
            assign_id: layoutCategoryId
        });

        return this
            .httpClient
            .put(this.adminTagUrl,
                JSON.stringify(tagOperationPut), {observe: 'response'});
    }

    copyFoodFromTag(tagIds: string[], fromTagId: string) {
        var tagOperationPut: ITagOperationPut = <ITagOperationPut>({
            tag_ids: tagIds,
            tag_operation_type: TagOperationType.CopyFoodFromTag,
            from_tag_id: fromTagId
        });

        return this
            .httpClient
            .put(this.adminTagUrl,
                JSON.stringify(tagOperationPut), {observe: 'response'});

    }

    addFoodFactor(tagId: string,fromAmount: string, fromUnitId: string, toAmount: string, toUnitId: string) {
        var url = `${this.adminFoodUrl}/${tagId}/manual/factor`;
        var foodFactor = new FoodFactor();
        foodFactor.from_unit_id = fromUnitId;
        foodFactor.to_unit_id = toUnitId;
        foodFactor.from_quantity = fromAmount;
        foodFactor.to_quantity = toAmount;
        return this.httpClient
            .post(url, JSON.stringify(foodFactor));
    }

    removeUserFoodFactors(tagId: string) {
        var url = `${this.adminFoodUrl}/${tagId}/manual/factor`;
        return this.httpClient
            .delete(url);
    }
}


