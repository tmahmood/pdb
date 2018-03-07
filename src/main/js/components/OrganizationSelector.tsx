import * as React from 'react';
import LocationField from './LocationField';


class OrganizationSelector extends React.Component<any, any> {
    constructor(props: any) {
        super(props);
    }


    render() {
        return <LocationField {...this.props}
                              field="participantOrganization"
                              caption="Party Organization"
                              locationType="organizations"
                              idKey="name"
                              canCreate={true}
                          />
    }
}
export default OrganizationSelector;

