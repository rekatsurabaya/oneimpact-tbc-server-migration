import React, { Component } from 'react';
import { makeStyles } from '@material-ui/core/styles';
import FormControlLabel from '@material-ui/core/FormControlLabel';
import Checkbox from '@material-ui/core/Checkbox';

const useStyles = makeStyles((theme) => ({
  root: {
    display: 'flex',
  },
  formControl: {
    margin: theme.spacing(3),
  },
}));

class CheckboxesGroup extends Component {

  constructor(props) {
    super(props);
    this.state = {
      checkArr:[],
      checked: this.props.checkedFalg
    };
  }


  componentDidUpdate(prevProps) {
    if(prevProps.checkedFalg != this.props.checkedFalg) {
      this.setState({checked: this.props.checkedFalg})
    }
  }

  handleCheck = (event, isInputChecked) => {
    this.setState({checked: isInputChecked})
    this.props.handleChangeCheckbox(this.props.value, isInputChecked)
  }


  render() {
    return (
      <FormControlLabel
        value={this.props.value}
        name={this.props.name}
        checked={this.state.checked}
        control={<Checkbox name={this.props.element.id} onChange={this.handleCheck}/>}
        //control={<Checkbox value={this.props.value} onChange={this.handleCheck} name={this.props.name} />}
        label={this.props.label} 
        
        />
    )
  }
}

export default CheckboxesGroup;
