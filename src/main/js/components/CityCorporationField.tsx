import * as React from 'react';
import LocationField from './LocationField';

class CityCorporationField extends React.Component<any, any> {
    constructor(props: any) {
        super(props);
    }

    render() {
       return <LocationField update={this.props.update}
                             updateListing={this.props.updateListing}
                             value={this.props.value}
                             field="participantCityCorporation"
                             caption="City Corporation"
                             locationType='citycorporations'
                             idKey='cityCorporationId'
                             source={this.props.source}
                             visible={this.props.visible}
                             clearable={true}
                         />
    }
}
export default CityCorporationField;
