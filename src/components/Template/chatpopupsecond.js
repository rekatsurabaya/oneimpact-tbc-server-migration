import React from 'react';
import { makeStyles } from '@material-ui/core/styles';
import Popover from '@material-ui/core/Popover';
import Typography from '@material-ui/core/Typography';
import Button from '@material-ui/core/Button';
import MoreVertIcon from '@material-ui/icons/MoreVert';
import List from '@material-ui/core/List';
import ListItem from '@material-ui/core/ListItem';
import ListItemIcon from '@material-ui/core/ListItemIcon';
import ListItemText from '@material-ui/core/ListItemText';

const useStyles = makeStyles((theme) => ({
  typography: {
    padding: theme.spacing(0),
  },
}));

function ListItemLink(props) {
  return <ListItem button component="a" {...props} />;
}

export default function SimplePopover() {
  const classes = useStyles();
  const [anchorEl, setAnchorEl] = React.useState(null);

  const handleClick = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const open = Boolean(anchorEl);
  const id = open ? 'simple-popover' : undefined;

  return (
    <div>
      <Button aria-describedby={id} variant="" color="" onClick={handleClick}>
      <MoreVertIcon></MoreVertIcon>
      </Button>
      <Popover
        id={id}
        open={open}
        anchorEl={anchorEl}
        onClose={handleClose}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'center',
        }}
        transformOrigin={{
          vertical: 'top',
          horizontal: 'center',
        }}
      >
        <Typography className={classes.typography}>
        <List component="nav" aria-label="secondary mailbox folders" className='popuplist'>
        <ListItem button>
          <ListItemText primary="View profile" className='popuplink' />
        </ListItem>
        <ListItemLink href="#simple-list">
          <ListItemText primary="Media, links and docs" className='popuplink' />
        </ListItemLink>
        <ListItem button>
          <ListItemText primary="Mute notifications" className='popuplink' />
        </ListItem>
        <ListItem button>
          <ListItemText primary="Change chat wallpaper" className='popuplink' />
        </ListItem>
      </List>
        </Typography>
      </Popover>
    </div>
  );
}
