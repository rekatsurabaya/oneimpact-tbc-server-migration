import React from 'react';
import Checkbox from '@material-ui/core/Checkbox';
import Favorite from '@material-ui/icons/Favorite';
import FavoriteBorder from '@material-ui/icons/FavoriteBorder';
import CheckIcon from '@material-ui/icons/Check';

export default function Checkboxes() {
  const [checked, setChecked] = React.useState(true);

  const handleChange = (event) => {
    setChecked(event.target.checked);
  };

  return (
    <div>
      <Checkbox
        checked={checked}
        icon={<CheckIcon />} checkedIcon={<CheckIcon />}
        onChange={handleChange}
        inputProps={{ 'aria-label': 'primary checkbox' }}
      />
     
    </div>
  );
}
