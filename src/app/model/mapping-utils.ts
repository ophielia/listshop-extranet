import {User} from './user';
import {ITag} from './tag';
import {AdminUser} from './admin-user';
import {ITagFullInfo} from './tag-fullinfo';
import {ICategoryMapping} from './category-mapping';
import {IFoodCategory} from './food-category';
import {IFood} from './food';
import {IConversionSample} from './conversion-sample';
import {ConversionGrid, IConversionGrid} from './conversion-grid';
import {ILayoutCategory} from './layout-category';


export default class MappingUtils {

    static showConsoleLogs: boolean = false;

    static toUser(r: any): User {
        return <User>({
            email: r.user.email,
            creation_date: r.user.creation_date,
            user_name: r.user.user_name,
            roles: r.user.roles,
            token: r.user.token

        });
    }

    static toAdminUser(r: any): AdminUser {
        return <AdminUser>({
            email: r.email,
            creation_date: r.creation_date,
            user_id: r.user_id,
            last_login: r.last_login,
            dish_count: r.dish_count,
            list_count: r.list_count,
            meal_plan_count: r.meal_plan_count
        });

    }



    static toTag(r: any): ITag {
        return MappingUtils._toTag(r.tag);
    }

    static toCategoryMapping(r: any): ICategoryMapping {
        return MappingUtils._toCategoryMapping(r.food_category_mapping);
    }

    static toLayoutCategoryMapping(r: any): ILayoutCategory {
        return MappingUtils._toLayoutCategoryMapping(r.layout_category);
    }

    static toFoodCategory(r: any): IFoodCategory {
        return MappingUtils._toFoodCategory(r.food_category);
    }

    static toFood(r: any): IFood {
        return MappingUtils._toFood(r.food);
    }

    static toTagFullInfo(r: any): ITagFullInfo {
        return MappingUtils._toTagFullInfo(r.tag);
    }




    private static _toTag(jsonResult: any): ITag {
        return <ITag>({
            tag_id: jsonResult.tag_id,
            user_id: jsonResult.user_id,
            description: jsonResult.description,
            is_inverted: false,
            is_group: jsonResult.is_group,
            name: jsonResult.name,
            parent_id: jsonResult.parent_id,
            power: jsonResult.power,
            tag_type: jsonResult.tag_type,
            is_expanded: false,
            search_select: jsonResult.search_select,
            assign_select: jsonResult.assign_select
        })
    }

    private static _toCategoryMapping(jsonResult: any): ICategoryMapping {
        let foodName = "---";
        if (jsonResult.food_category_name) {
            foodName = jsonResult.food_category_name
        }
        return <ICategoryMapping>({
            tag_id: jsonResult.tag_id,
            tag_name: jsonResult.tag_name,
            food_category_id: jsonResult.food_category_id,
            food_category_name: foodName
        })
    }

    private static _toLayoutCategoryMapping(jsonResult: any): ILayoutCategory {
        return <ILayoutCategory>({
            name: jsonResult.name,
            category_id: jsonResult.category_id
        });
    }

    private static _toFoodCategory(jsonResult: any): IFoodCategory {

        return <IFoodCategory>({
            food_category_id: jsonResult.category_id,
            food_category_name: jsonResult.name
        })
    }

    private static _toFood(jsonResult: any): IFood {
        let grid: ConversionGrid = null;
        if (jsonResult.conversion_grid != null) {
            grid = this._toConversionGrid(jsonResult.conversion_grid);
        }
        return <IFood>({
            food_id: jsonResult.id,
            category_id: jsonResult.category_id,
            name: jsonResult.name,
            factors: grid
        })
    }

    private static _toConversionGrid(jsonResult: any): IConversionGrid {

        return <IConversionGrid>({
            sample: jsonResult.samples.map(MappingUtils._toConversionSample)
        })
    }

    private static _toConversionSample(jsonResult: any): IConversionSample {

        return <IConversionSample>({
            fromAmount: jsonResult.from_amount,
            fromUnit: jsonResult.from_unit,
            toAmount: jsonResult.to_amount,
            toUnit: jsonResult.to_unit,
            userDefined: jsonResult.user_defined
        })
    }

    private static _toTagFullInfo(jsonResult: any): ITagFullInfo {
        let grid: ConversionGrid = null;
        if (jsonResult.conversion_grid != null) {
            grid = this._toConversionGrid(jsonResult.conversion_grid);
        }
        return <ITagFullInfo>({
            tag_id: jsonResult.tag_id,
            name: jsonResult.name,
            description: jsonResult.description,
            tag_type: jsonResult.tag_type,
            power: jsonResult.power,
            parent_id: jsonResult.parent_id,
            parent_name: jsonResult.parent_name,
            is_group: jsonResult.is_group,
            is_liquid: jsonResult.is_liquid,
            conversion_id: jsonResult.conversion_id,
            food_id: jsonResult.food_id,
            food_name: jsonResult.food_name,
            layout_category: jsonResult.layout_category,
            layout_category_id: jsonResult.layout_category_id,
            user_id: jsonResult.user_id,
            status: jsonResult.status_display,
            samples: grid
        })
    }

}
