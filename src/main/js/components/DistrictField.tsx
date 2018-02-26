import * as React from 'react';
import LocationField from './LocationField';

class DistrictField extends React.Component<any, any> {
    constructor(props: any) {
        super(props);
    }

    render() {
       return <LocationField update={this.props.update}
                             updateListing={this.props.updateListing}
                             value={this.props.value}
                             field="participantDistrict"
                             caption="District"
                             locationType='districts'
                             idKey='districtId'
                             source={this.props.source}
                         />
    }
}
export default DistrictField;
