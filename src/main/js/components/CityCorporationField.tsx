import * as React from 'react';
import LocationField from './LocationField';

class CityCorporationField extends React.Component<any, any> {
    constructor(props: any) {
        super(props);
    }

    render() {
       return <LocationField {...this.props}
                             field="participantCityCorporation"
                             caption="City Corporation"
                             locationType='citycorporations'
                             idKey='cityCorporationId'
                             clearable={true}
                         />
    }
}
export default CityCorporationField;
