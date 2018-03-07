import * as React from 'react';
import LocationField from './LocationField';

class DistrictField extends React.Component<any, any> {
    constructor(props: any) {
        super(props);
    }

    render() {
       return <LocationField {...this.props}
                             field="participantDistrict"
                             caption="District"
                             locationType='districts'
                             idKey='districtId'
                         />
    }
}
export default DistrictField;
