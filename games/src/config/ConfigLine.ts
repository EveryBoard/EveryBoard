import { JSONPrimitive, MGPValidation } from '@everyboard/lib';

import { Localized } from '../utils/LocaleUtils';

import { ConfigDescriptionType, RulesConfig } from './RulesConfig';

export abstract class ConfigLine {

    protected constructor(
        public readonly defaultValue: ConfigDescriptionType,
        public readonly title: Localized,
        public readonly mustDisplay: (config: RulesConfig) => boolean = (_: RulesConfig) => true,
    ) {}

    // Should check if the value is valid
    public abstract checkValidity(value: JSONPrimitive): MGPValidation;

}
