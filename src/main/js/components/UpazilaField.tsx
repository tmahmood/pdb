import * as React from 'react';
import LocationField from './LocationField';

class UpazilaField extends React.Component<any, any> {
    constructor(props: any) {
        super(props);
    }

    render() {
       return <LocationField {...this.props}
                             field="participantUpazila"
                             caption="Upazila/Thana"
                             locationType='upazilas'
                             idKey='upazilaId'
                         />
    }
}
export default UpazilaField;
