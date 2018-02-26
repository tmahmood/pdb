import * as React from 'react';
import LocationField from './LocationField';


class DesignationSelector extends React.Component<any, any> {
    constructor(props: any) {
        super(props);
    }

    render() {
        return <LocationField update={this.props.update}
                              source={this.props.source}
                              field="participantDesignation"
                              caption="Party Designation"
                              locationType="designations"
                              canCreate={true}
                              idKey="name"
                              value={this.props.value}
                          />
    }

}
export default DesignationSelector;

