import React from 'react';
import { makeStyles } from '@material-ui/core/styles';
import FormLabel from '@material-ui/core/FormLabel';
import FormControl from '@material-ui/core/FormControl';
import FormGroup from '@material-ui/core/FormGroup';
import FormControlLabel from '@material-ui/core/FormControlLabel';
import FormHelperText from '@material-ui/core/FormHelperText';
import Checkbox from '@material-ui/core/Checkbox';
import CheckIcon from '@material-ui/icons/Check';

const useStyles = makeStyles((theme) => ({
  root: {
    display: 'flex',
  },
  formControl: {
    margin: theme.spacing(0),
  },
}));

export default function CheckboxesGroup() {
  const classes = useStyles();
  const [state, setState] = React.useState({
    gilad: true,
    jason: false,
    antoine: false,
    four: false,
    five: false,
    six: false,
    seven: false,
    eight: false,
    nine: false,
  });

  const handleChange = (event) => {
    setState({ ...state, [event.target.name]: event.target.checked });
  };

  const { gilad, jason, antoine,four,five,six,seven,eight,nine } = state;
  const error = [gilad, jason, antoine,four,five,six,seven,eight,nine].filter((v) => v).length !== 2;

  return (
    <div className={classes.root}>
      <FormControl component="fieldset" className={classes.formControl}>
      
        <FormGroup>
       
          <FormControlLabel
            control={<Checkbox checkedIcon={<CheckIcon />} checked={gilad} onChange={handleChange} name="gilad" />}
            label="The designated TB testing facility denied me testing for TB" 
          />
          <FormControlLabel
            control={<Checkbox checkedIcon={<CheckIcon />} checked={jason} onChange={handleChange} name="jason" />}
            label="The designated TB treatment facility denied me TB treatment"
          />
          <FormControlLabel
            control={<Checkbox checkedIcon={<CheckIcon />} checked={antoine} onChange={handleChange} name="antoine" />}
            label="The HIV testing center denied me HIV testing"
          />
           <FormControlLabel
            control={<Checkbox checkedIcon={<CheckIcon />} checked={four} onChange={handleChange} name="four" />}
            label="The TB testing facility I visited did not have an advance nucleic acid based test such as GeneXpert or Trunat"
          />
           <FormControlLabel
            control={<Checkbox checkedIcon={<CheckIcon />} checked={five} onChange={handleChange} name="five" />}
            label="The TB testing facility I visited did not have an advance nucleic acid based test such as GeneXpert or Trunat"
          />
           <FormControlLabel
            control={<Checkbox checkedIcon={<CheckIcon />} checked={six} onChange={handleChange} name="six" />}
            label="The TB test results were not shared with me by the TB testing facility"
          />
           <FormControlLabel
            control={<Checkbox checkedIcon={<CheckIcon />} checked={seven} onChange={handleChange} name="seven" />}
            label="I am an MDR TB patient and I do not have access to MDR specific drugs"
          />
           <FormControlLabel
            control={<Checkbox checkedIcon={<CheckIcon />} checked={eight} onChange={handleChange} name="eight" />}
            label="I have TB and my treatment center do not screen my household members"
          />
           <FormControlLabel
            control={<Checkbox checkedIcon={<CheckIcon />} checked={nine} onChange={handleChange} name="nine" />}
            label="I have TB and my treatment center did not put my children who are below 5 or household members living with HIV on TB preventive treatment"
          />
        </FormGroup>
      
      </FormControl>
      
    </div>
  );
}
