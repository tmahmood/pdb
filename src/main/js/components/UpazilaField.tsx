import * as React from 'react';
import LocationField from './LocationField';

class UpazilaField extends React.Component<any, any> {
    constructor(props: any) {
        super(props);
    }

    render() {
       return <LocationField update={this.props.update}
                             updateListing={this.props.updateListing}
                             value={this.props.value}
                             field="participantUpazila"
                             caption="Upazila/Thana"
                             locationType='upazilas'
                             idKey='upazilaId'
                             source={this.props.source}
                             visible={this.props.visible}
                         />
    }
}
export default UpazilaField;
