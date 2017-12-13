import * as React from 'react';

class LocationDetails extends React.Component<any, any> {

    constructor(props: any) {
        super(props);
    }

    render() {
        if (this.props.division) {
            for (var i = 0, len = this.props.locations.length; i < len; i++) {
                if (this.props.locations[i].id === this.props.divisionId) {
                    return this.props.locations[i].name;
                }
            }
        }
        if (this.props.district) {
            
        }
    }

}

export default LocationDetails;

