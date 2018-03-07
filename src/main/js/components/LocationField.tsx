import * as React from 'react';
import InputField from './InputField';

class LocationField extends React.Component<any, any> {
    constructor(props: any) {
        super(props);
        this.state = { items: null };
        this.updateLocationTree = this.updateLocationTree.bind(this);
    }

    updateLocationTree(key: string, val: number) {
        this.props.update(key, val);
        if(this.props.updateRelatedListing) {
            this.props.updateRelatedListing(this.props.locationType, val, this.state.items);
        }
    }

    componentDidMount() {
        this.loadSelectOptions(this.props.source);
    }

    loadSelectOptions(url:string) {
        if(url) {
            var parent: any = this;
            fetch(url, { credentials: 'include' })
              .then(response => response.json())
              .then(json => { 
                  this.setState({ items: json._embedded[parent.props.locationType] }) 
              });
        }
    }

    componentWillReceiveProps(nextProps: any) {
        this.loadSelectOptions(nextProps.source);
    }

    render() {
        var parent: any = this;
        var locList: any = [];
        if (this.state.items != null) {
            locList = this.state.items.map((item: any) => {
                        var lbl = item.name;
                        if(parent.props.optionFormat) {
                            lbl = parent.props.optionFormat(item);
                        }
                        return { value: item[parent.props.idKey],
                                 label: lbl };
                  });
        }
        if(this.props.visible == undefined || this.props.visible == true) {
            return <InputField caption={this.props.caption}
                               field={this.props.field}
                               value={this.props.value}
                               fieldType={this.props.canCreate === true ? "create" : "select"}
                               handleInputChange={this.updateLocationTree}
                               options={locList} 
                               clearable={this.props.clearable}
                               />
        }
        return '';
    }
}
export default LocationField;
