import * as React from 'react';
import Select from 'react-select';

class FilterRowSelect extends React.Component<any, any> {
    constructor(props: any) {
        super(props);
        this.handleSelectChange = this.handleSelectChange.bind(this);
        this.state = {
            value: []
        }
    }

    componentWillMount() {
        var parent = this;
        if (this.props.notRemote) {
            var listing = this.props.buildItems();
            this.setState({
               items: listing.map((v:any) => parent.props.getOption(v))
            });
            return;
        }
        fetch(this.props.url, { credentials: 'include' })
            .then((response: any) => {
                return response.json();
            })
            .then(json => {
                var items = json._embedded[parent.props.src].map((item: any) => {
                    return parent.props.getOption(item);
                });
                this.setState({
                    items: items
                })
            });
    }

    handleSelectChange(value:any) {
        this.setState({ value });
        if('value' in value) {
            this.props.updateFilter(this.props.src, value.value);
        } else  {
            this.props.updateFilter(this.props.src, value);
        }
    }

    render() {
        return <Select multi onChange={this.handleSelectChange} options={this.state.items}
                placeholder={this.props.placeholder} value={this.state.value} removeSelected
        />

    }
}
export default FilterRowSelect;

