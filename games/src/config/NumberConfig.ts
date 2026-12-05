import { JSONPrimitive, MGPValidation } from '@everyboard/lib';

import { Localized } from '../utils/LocaleUtils';
import { MGPValidator } from '../utils/MGPValidator';

import { ConfigLine } from './ConfigLine';
import { RulesConfig } from './RulesConfig';


export class NumberConfig extends ConfigLine {

    public constructor(
        defaultValue: number,
        title: Localized,
        public readonly validator: MGPValidator,
        mustDisplay: (config: RulesConfig) => boolean = (_: RulesConfig) => true,
    ) {
        super(defaultValue, title, mustDisplay);
    }

    public checkValidity(value: JSONPrimitive): MGPValidation {
        if (typeof (value) === 'number') {
            return this.validator(value);
        } else {
            return MGPValidation.failure('NumberConfig expects a number value');
        }
    }

}
